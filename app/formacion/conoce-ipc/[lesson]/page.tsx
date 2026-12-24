import { notFound } from "next/navigation";
import { LessonAccess } from "@/components/LessonAccess";
import { conoceIpcCourse, conoceIpcLessons, getConoceIpcLesson } from "@/config/courses";
import { resolveCourseVideo } from "@/lib/courseVideo";
import { localPreview } from "@/lib/formationServer";

export function generateStaticParams() {
  return conoceIpcLessons.map((lesson) => ({ lesson: lesson.slug }));
}

export default async function CourseLessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson: slug } = await params;
  const lesson = getConoceIpcLesson(slug);
  if (!lesson) notFound();
  return (
    <LessonAccess
      localPreview={localPreview}
      course={conoceIpcCourse}
      lesson={lesson}
      productionVideoUrl={localPreview ? resolveCourseVideo(conoceIpcCourse.slug, lesson.slug) : null}
    />
  );
}
