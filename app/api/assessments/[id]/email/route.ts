import { NextResponse } from "next/server";
import { stages } from "@/config/discipleship";
import { sendParticipantResult } from "@/lib/email";
import { createAdminSupabase } from "@/lib/supabase";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));

  const supabase = createAdminSupabase();
  const { data, error } = await supabase.from("assessments").select("*").eq("id", id).single();

  if (error || !data) {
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
  await sendParticipantResult(recipientEmail, data.participant_name, result, appUrl, id);

  return NextResponse.json({ ok: true });
}
