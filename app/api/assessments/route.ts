import { NextResponse } from "next/server";
import { getQuestionAnswerOptions, questions } from "@/config/discipleship";
import { sendAdminNotification, sendParticipantResult } from "@/lib/email";
import { accountsEnabled } from "@/lib/formationServer";
import { calculateAssessmentResult } from "@/lib/scoring";
import { createAdminSupabase } from "@/lib/supabase";
import { assessmentPayloadSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (accountsEnabled) {
    return NextResponse.json({ error: "Inicia sesión en Mi ruta para hacer el diagnóstico." }, { status: 403 });
  }
  try {
    const body = await request.json();
    const parsed = assessmentPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Datos invalidos." }, { status: 400 });
    }

    const payload = parsed.data;
    const result = calculateAssessmentResult(payload.answers);
    const supabase = createAdminSupabase();

    const { data: assessment, error } = await supabase
      .from("assessments")
      .insert({
        participant_name: payload.participantName,
        email: payload.email || null,
        phone: payload.phone,
        membership_status: payload.membershipStatus,
        ministry: payload.ministry || null,
        consent: payload.consent,
        result_stage: result.stageName,
        result_role: result.role,
        next_step: result.nextStep,
        strengths: result.strengths,
        growth_areas: result.growthAreas,
        stage_scores: result.stageScores,
        follow_up_status: "Nuevo",
      })
      .select("*")
      .single();

    if (error || !assessment) {
      console.error("Supabase assessment insert failed", {
        code: error?.code,
        message: error?.message,
        details: error?.details,
        hint: error?.hint,
      });
      return NextResponse.json({ error: "No pudimos guardar el diagnostico. Revisa la conexion con Supabase." }, { status: 500 });
    }

    const answers = questions.map((question) => {
      const value = payload.answers[question.id];
      return {
        assessment_id: assessment.id,
        question_id: question.id,
        stage: question.stage,
        question_text: question.text,
        answer_label: getQuestionAnswerOptions(question).find((option) => option.value === value)?.label ?? "",
        answer_value: value,
        is_critical: Boolean(question.critical),
      };
    });

    const { error: answerError } = await supabase.from("assessment_answers").insert(answers);
    if (answerError) {
      console.error("Supabase answers insert failed", {
        code: answerError.code,
        message: answerError.message,
        details: answerError.details,
        hint: answerError.hint,
      });
      return NextResponse.json({ error: "Guardamos el diagnostico, pero faltaron respuestas. Contacta al administrador." }, { status: 500 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    await Promise.allSettled([
      sendAdminNotification(assessment, appUrl),
      payload.email && payload.sendEmail
        ? sendParticipantResult(payload.email, payload.participantName, result, appUrl, assessment.id)
        : Promise.resolve(),
    ]);

    return NextResponse.json({ id: assessment.id, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const isSupabaseConfigError = message.includes("Supabase");

    return NextResponse.json(
      {
        error: isSupabaseConfigError
          ? "La conexion de resultados todavia no esta activa. Tus respuestas estan completas; cuando IPC termine la configuracion, este boton guardara el diagnostico y mostrara tu resultado al instante."
          : "No pudimos completar el diagnostico en este momento. Intentalo otra vez en unos minutos.",
        code: isSupabaseConfigError ? "CONFIG_MISSING" : "UNKNOWN_ERROR",
      },
      { status: 500 },
    );
  }
}
