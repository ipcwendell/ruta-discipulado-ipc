import { NextResponse } from "next/server";
import { stages } from "@/config/discipleship";
import { sendParticipantResult } from "@/lib/email";
import { accountsEnabled } from "@/lib/formationServer";
import { createAdminSupabase } from "@/lib/supabase";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (accountsEnabled) {
    return NextResponse.json({ error: "El envío por correo solo está disponible desde Mi ruta." }, { status: 403 });
  }
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { email?: string };

  const supabase = createAdminSupabase();
  const { data, error } = await supabase.from("assessments").select("*").eq("id", id).single();

  if (error || !data || data.journey_user_id) {
    return NextResponse.json({ error: "Resultado no encontrado." }, { status: 404 });
  }

  const recipientEmail = body.email || data.email;

  if (!recipientEmail) {
    return NextResponse.json({ error: "Necesitamos un correo electronico." }, { status: 400 });
  }

  const stage = stages.find((item) => item.name === data.result_stage) ?? stages[0];
  const result = {
    currentStage: stage.key,
    stageName: data.result_stage,
    role: data.result_role,
    description: stage.description,
    nextStep: data.next_step,
    strengths: data.strengths,
    growthAreas: data.growth_areas,
    stageScores: data.stage_scores,
  };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  const emailResult = await sendParticipantResult(recipientEmail, data.participant_name, result, appUrl, id);

  if (!emailResult.ok) {
    const isMissingConfig = emailResult.error === "EMAIL_NOT_CONFIGURED";
    return NextResponse.json(
      {
        error: isMissingConfig
          ? "El envio por correo todavia no esta configurado."
          : "No pudimos enviar el correo. Revisa la configuracion de Resend.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
