import { formationRequest, FormationError, requireUser } from "@/lib/formationServer";
import { conversationAction } from "@/lib/conversations";
import { notifyConversation } from "@/lib/conversationServer";

export function GET(request: Request) {
  return formationRequest(async () => {
    const { db } = await requireUser(request, true);
    const { data } = await db.from("formation_conversations")
      .select("id,assessment_id,course_slug,lesson_slug,reason,comment,status,leader,revision,created_at,notification,participant:assessments!inner(participant_name,phone,email)")
      .order("created_at", { ascending: false }).throwOnError();
    return data;
  });
}

export function POST(request: Request) {
  return formationRequest(async () => {
    const { db } = await requireUser(request, true);
    const parsed = conversationAction.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new FormationError(400, "Revisa el estado y el nombre del líder.");
    const action = parsed.data;
    if (action.action === "notify") {
      const sent = await notifyConversation(db, action.id);
      if (!sent) throw new FormationError(409, "No se pudo enviar el aviso. Actualiza la bandeja y verifica la configuración del correo.");
      return { notification: "sent" };
    }
    const { data } = await db.from("formation_conversations")
      .update({ ...action.changes, revision: action.revision + 1 })
      .eq("id", action.id).eq("revision", action.revision)
      .select("status,leader,revision").maybeSingle().throwOnError();
    if (!data) throw new FormationError(409, "Otra persona actualizó esta solicitud. Actualiza la bandeja antes de editarla.");
    return data;
  });
}
