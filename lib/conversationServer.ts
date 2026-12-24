import "server-only";
import { sendConversationNotification, type ConversationNotice } from "./email";
import type { requireUser } from "./formationServer";

type Database = Awaited<ReturnType<typeof requireUser>>["db"];

export async function notifyConversation(db: Database, id: string) {
  const { data: item } = await db.from("formation_conversations")
    .select("id,course_slug,lesson_slug,participant:assessments!inner(participant_name,phone)")
    .eq("id", id).in("notification", ["pending", "failed"]).neq("status", "Resuelto")
    .maybeSingle().throwOnError().overrideTypes<ConversationNotice | null, { merge: false }>();
  if (!item) return false;
  const delivered = await sendConversationNotification(item).catch(() => false);
  await db.from("formation_conversations").update({ notification: delivered ? "sent" : "failed" })
    .eq("id", id).in("notification", ["pending", "failed"]).throwOnError();
  return delivered;
}
