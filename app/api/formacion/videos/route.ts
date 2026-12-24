import { videoAction } from "@/lib/formation";
import { formationRequest, FormationError, requireUser } from "@/lib/formationServer";
import { checkStreamConnection, inspectDraft, playbackUrl, startUpload } from "@/lib/stream";

export function GET(request: Request) {
  return formationRequest(async () => {
    const { db } = await requireUser(request, true);
    const { data } = await db.from("formation_videos")
      .select("course_slug,lesson_slug,draft_uid,published_uid,duration_seconds").throwOnError();
    return { videos: data, ...await checkStreamConnection() };
  });
}

export function POST(request: Request) {
  return formationRequest(async () => {
    const { db } = await requireUser(request, true);
    const parsed = videoAction.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new FormationError(400, "Revisa la lección y el archivo.");
    const action = parsed.data;
    const key = { course_slug: action.course, lesson_slug: action.lesson };
    if (action.action === "upload") {
      const upload = await startUpload(action.size, `${action.course}/${action.lesson}.mp4`);
      await db.from("formation_videos").upsert({ ...key, draft_uid: upload.uid },
        { onConflict: "course_slug,lesson_slug", defaultToNull: false }).throwOnError();
      return upload;
    }
    const conflict = new FormationError(409, "El video cambió. Actualiza la lista antes de continuar.");
    if (action.action === "retire") {
      const { data } = await db.from("formation_videos")
        .update({ published_uid: null, published_at: null, duration_seconds: null, draft_uid: action.uid })
        .match({ ...key, published_uid: action.uid }).is("draft_uid", null).select().maybeSingle().throwOnError();
      if (!data) throw conflict;
      return { saved: true };
    }
    const { data: row } = await db.from("formation_videos").select("draft_uid,published_uid")
      .match(key).maybeSingle().throwOnError();
    if (action.action === "preview" && row?.published_uid === action.uid) {
      return { state: "ready", url: await playbackUrl(action.uid) };
    }
    if (row?.draft_uid !== action.uid) throw conflict;
    const draft = await inspectDraft(action.uid);
    if (action.action === "preview") {
      return draft.state === "ready" ? { ...draft, url: await playbackUrl(action.uid) } : draft;
    }
    if (draft.state !== "ready" || draft.duration < 300 || draft.duration > 3600) {
      throw new FormationError(409, "El video debe estar procesado y durar entre 5 y 60 minutos.");
    }
    const { data } = await db.from("formation_videos")
      .update({ published_uid: action.uid, draft_uid: null, duration_seconds: draft.duration, published_at: new Date().toISOString() })
      .match({ ...key, draft_uid: action.uid }).select().maybeSingle().throwOnError();
    if (!data) throw conflict;
    return { saved: true };
  });
}
