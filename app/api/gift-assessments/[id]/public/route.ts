import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const supabase = createAdminSupabase();

  const { data, error } = await supabase
    .from("gift_assessments")
    .select("id, participant_name, top_gifts, gift_scores, next_step, pastoral_note, created_at")
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Resultado no encontrado." }, { status: 404 });
  }

  return NextResponse.json(data);
}
