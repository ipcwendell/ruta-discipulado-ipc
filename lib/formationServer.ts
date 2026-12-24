import "server-only";
import { createAdminSupabase } from "@/lib/supabase";

const requested = process.env.FORMATION_ACCOUNTS_ENABLED === "true";
export const accountsEnabled = requested && !!(process.env.NEXT_PUBLIC_SUPABASE_URL
  && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
export const localPreview = !requested && process.env.NODE_ENV === "development";

export class FormationError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function formationRequest(run: () => Promise<unknown>) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    if (!accountsEnabled) throw new FormationError(503, "Formación aún no está conectada.");
    return Response.json(await run(), { headers });
  } catch (err) {
    const known = err instanceof FormationError;
    return Response.json({ error: known ? err.message : "No hay conexión con Formación. Intenta de nuevo." },
      { status: known ? err.status : 503, headers });
  }
}

export async function requireUser(request: Request, admin = false) {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) throw new FormationError(401, "Inicia sesión para continuar.");
  const db = createAdminSupabase();
  const { data: { user }, error } = await db.auth.getUser(token);
  if (error || !user?.email_confirmed_at) throw new FormationError(401, "Vuelve a iniciar sesión.");
  if (admin) {
    const { data } = await db.from("formation_admins").select("user_id").eq("user_id", user.id).maybeSingle().throwOnError();
    if (!data) throw new FormationError(403, "Esta cuenta no tiene acceso administrativo.");
  }
  return { db, user };
}

export async function loadProgress(db: ReturnType<typeof createAdminSupabase>, userId: string) {
  const { data } = await db.from("formation_progress")
    .select("course_slug,lesson_slug,position_seconds,watched,reading_confirmed,quiz_score,video_uid,wants_help")
    .eq("user_id", userId).order("updated_at", { ascending: false }).throwOnError();
  return data;
}

export async function diagnosisProfile(db: ReturnType<typeof createAdminSupabase>, userId: string) {
  const { data, error } = await db.from("assessments").select("participant_name,result_stage")
    .eq("journey_user_id", userId).maybeSingle();
  // The catalog can still show reading guides while the migration is pending.
  if (error?.code === "42703") return undefined;
  if (error) throw error;
  return data;
}

export async function lessonProgress(db: ReturnType<typeof createAdminSupabase>, userId: string) {
  const [profile, progress] = await Promise.all([diagnosisProfile(db, userId), loadProgress(db, userId)]);
  if (!profile) throw new FormationError(403, "Comienza por tu diagnóstico en Mi ruta.");
  return progress;
}

export async function loadCatalog({ db, user }: Awaited<ReturnType<typeof requireUser>>) {
  const [saved, { data: videos }] = await Promise.all([
    loadProgress(db, user.id),
    db.from("formation_videos").select("course_slug,lesson_slug,duration_seconds,published_uid")
      .not("published_uid", "is", null).throwOnError(),
  ]);
  const progress = saved.filter(row => row.quiz_score === 10 || videos.some(video =>
    video.course_slug === row.course_slug && video.lesson_slug === row.lesson_slug && video.published_uid === row.video_uid))
    .map(({ course_slug, lesson_slug, position_seconds, watched, reading_confirmed, quiz_score }) =>
      ({ course_slug, lesson_slug, position_seconds, watched, reading_confirmed, quiz_score }));
  const publications = videos.map(({ course_slug, lesson_slug, duration_seconds }) =>
    ({ course_slug, lesson_slug, duration_seconds }));
  return { progress, publications };
}

export async function publishedLesson(db: ReturnType<typeof createAdminSupabase>, course: string, lesson: string) {
  const { data } = await db.from("formation_videos").select("published_uid,duration_seconds")
    .eq("course_slug", course).eq("lesson_slug", lesson).maybeSingle().throwOnError();
  if (!data?.published_uid) throw new FormationError(404, "En Mi ruta encontrarás la lectura que te corresponde.");
  return data;
}
