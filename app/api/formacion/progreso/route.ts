import { canStart, checkpointInput, gradeCheckpoint, participantName } from "@/lib/formation";
import { stages } from "@/config/discipleship";
import { after } from "next/server";
import { notifyConversation } from "@/lib/conversationServer";
import { createAdminSupabase } from "@/lib/supabase";
import { diagnosisProfile, formationRequest, FormationError, loadCatalog, lessonProgress, publishedLesson, requireUser } from "@/lib/formationServer";

export function GET(request: Request) {
  return formationRequest(async () => {
    const account = request.headers.has("authorization") ? await requireUser(request) : null;
    if (!account) {
      const { data } = await createAdminSupabase().from("formation_videos")
        .select("course_slug,lesson_slug,duration_seconds").not("published_uid", "is", null).throwOnError();
      return { publications: data, email: null, progress: [], displayName: "" };
    }
    const [catalog, profile] = await Promise.all([loadCatalog(account), diagnosisProfile(account.db, account.user.id)]);
    return { ...catalog, email: account.user.email, needsDiagnosis: profile === null,
      stage: stages.find(stage => stage.name === profile?.result_stage)?.key,
      displayName: participantName(account.user.user_metadata?.ipc_display_name) || profile?.participant_name?.split(" ")[0] || "" };
  });
}

export function POST(request: Request) {
  return formationRequest(async () => {
    const { db, user } = await requireUser(request);
    const parsed = checkpointInput.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new FormationError(400, "No se pudo validar el avance.");
    const { course, lesson, uid } = parsed.data;
    const video = await publishedLesson(db, course, lesson);
    if (video.published_uid !== uid) throw new FormationError(409, "Hay una nueva versión. Recarga la lección.");
    const checkpoint = gradeCheckpoint(parsed.data, video.duration_seconds);
    if (!checkpoint) throw new FormationError(400, "Revisa el video, la lectura y tus respuestas.");
    const progress = await lessonProgress(db, user.id);
    if (!canStart(progress, course, lesson)) throw new FormationError(403, "Completa primero la lección anterior.");
    if (checkpoint.quiz_score === 10) {
      const { data } = await db.rpc("complete_ipc_quiz", {
        p_user: user.id, p_checkpoint: checkpoint, p_response: parsed.data.response,
        p_comment: parsed.data.comment || null,
      }).throwOnError();
      if (data.new_request_id) {
        after(async () => {
          try { await notifyConversation(db, data.new_request_id); }
          catch { console.error("No se pudo procesar el aviso de seguimiento pastoral."); }
        });
      }
      return { synced: true, requested: data.requested };
    }
    await db.from("formation_progress").upsert({ ...checkpoint, user_id: user.id },
      { onConflict: "user_id,course_slug,lesson_slug" }).throwOnError();
    return { synced: true };
  });
}
