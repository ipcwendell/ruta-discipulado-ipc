import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const supabase = createAdminSupabase();

  const { data, error } = await supabase
    .from("assessments")
    .select("id, participant_name, email, result_stage, result_role, next_step, strengths, growth_areas, stage_scores, created_at")
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Resultado no encontrado." }, { status: 404 });
  }

  const { email: _email, ...publicData } = data;

  return NextResponse.json({ ...publicData, has_email: Boolean(_email) });
}
