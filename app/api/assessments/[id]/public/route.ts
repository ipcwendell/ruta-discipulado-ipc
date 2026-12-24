import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const supabase = createAdminSupabase();

  const { data, error } = await supabase
    .from("assessments")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data || data.journey_user_id) {
    return NextResponse.json({ error: "Resultado no encontrado." }, { status: 404 });
  }

  const { participant_name, result_stage, result_role, next_step, strengths, growth_areas, stage_scores, created_at } = data;
  return NextResponse.json({ id, participant_name, result_stage, result_role, next_step,
    strengths, growth_areas, stage_scores, created_at, has_email: Boolean(data.email) });
}
