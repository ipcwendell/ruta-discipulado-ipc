import { NextResponse } from "next/server";
import { giftQuestions } from "@/config/gifts";
import { calculateGiftAssessmentResult } from "@/lib/giftScoring";
import { createAdminSupabase } from "@/lib/supabase";
import { giftAssessmentPayloadSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = giftAssessmentPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Datos invalidos." }, { status: 400 });
    }

    const payload = parsed.data;
    const result = calculateGiftAssessmentResult(payload.answers);
    const supabase = createAdminSupabase();

    const { data: assessment, error } = await supabase
      .from("gift_assessments")
      .insert({
        participant_name: payload.participantName,
        email: payload.email || null,
        phone: payload.phone,
        membership_status: payload.membershipStatus,
        ministry: payload.ministry || null,
        consent: payload.consent,
        top_gifts: result.topGifts,
        gift_scores: result.scores,
        next_step: result.nextStep,
        pastoral_note: result.pastoralNote,
        follow_up_status: "Nuevo",
      })
      .select("*")
      .single();

    if (error || !assessment) {
      console.error("Supabase gift assessment insert failed", {
        code: error?.code,
        message: error?.message,
        details: error?.details,
        hint: error?.hint,
      });
      return NextResponse.json({ error: "No pudimos guardar la evaluacion. Revisa la conexion con Supabase." }, { status: 500 });
    }

    const answers = giftQuestions.map((question) => ({
      gift_assessment_id: assessment.id,
      question_id: question.id,
      gift: question.gift,
      question_text: question.text,
      answer_value: payload.answers[question.id],
    }));

    const { error: answerError } = await supabase.from("gift_assessment_answers").insert(answers);
    if (answerError) {
      console.error("Supabase gift answers insert failed", {
        code: answerError.code,
        message: answerError.message,
        details: answerError.details,
        hint: answerError.hint,
      });
      return NextResponse.json({ error: "Guardamos la evaluacion, pero faltaron respuestas. Contacta al administrador." }, { status: 500 });
    }

    return NextResponse.json({ id: assessment.id, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const isSupabaseConfigError = message.includes("Supabase");

    return NextResponse.json(
      {
        error: isSupabaseConfigError
          ? "La conexion de resultados todavia no esta activa. Tus respuestas estan completas; cuando IPC termine la configuracion, este boton guardara la evaluacion."
          : "No pudimos completar la evaluacion en este momento. Intentalo otra vez en unos minutos.",
        code: isSupabaseConfigError ? "CONFIG_MISSING" : "UNKNOWN_ERROR",
      },
      { status: 500 },
    );
  }
}
