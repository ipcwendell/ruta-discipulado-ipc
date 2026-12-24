import { canStart, findRow, lessonRef } from "@/lib/formation";
import { formationRequest, FormationError, lessonProgress, publishedLesson, requireUser } from "@/lib/formationServer";
import { playbackUrl } from "@/lib/stream";
import { formationCourses } from "@/config/courses";

export function POST(request: Request) {
  return formationRequest(async () => {
    const { db, user } = await requireUser(request);
    const parsed = lessonRef.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new FormationError(400, "La lección no existe.");
    const { course, lesson } = parsed.data;
    const progress = await lessonProgress(db, user.id);
    if (!canStart(progress, course, lesson)) throw new FormationError(403, "Completa primero las lecciones anteriores.");
    const { published_uid: uid } = await publishedLesson(db, course, lesson);
    const saved = findRow(progress, course, lesson);
    const lessons = formationCourses.find(item => item.slug === course)!.lessons;
    const next = lessons[lessons.findIndex(item => item.slug === lesson) + 1];
    const following = next && await db.from("formation_videos").select("lesson_slug")
      .eq("course_slug", course).eq("lesson_slug", next.slug).not("published_uid", "is", null)
      .maybeSingle().throwOnError();
    return {
      uid, userId: user.id, url: await playbackUrl(uid), nextAvailable: !!following?.data,
      saved: saved && (saved.video_uid === uid || saved.quiz_score === 10) ? saved : null,
    };
  });
}
