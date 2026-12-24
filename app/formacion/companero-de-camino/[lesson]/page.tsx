import { notFound } from "next/navigation";
import { LessonAccess } from "@/components/LessonAccess";
import {
  companeroDeCaminoCourse,
  companeroDeCaminoLessons,
  getCourseLesson,
} from "@/config/courses";
import { resolveCourseVideo } from "@/lib/courseVideo";
import { localPreview } from "@/lib/formationServer";

export function generateStaticParams() {
  return companeroDeCaminoLessons.map((lesson) => ({ lesson: lesson.slug }));
}

export default async function CompanionLessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson: slug } = await params;
  const lesson = getCourseLesson(companeroDeCaminoCourse.slug, slug);
  if (!lesson) notFound();

  return (
    <LessonAccess
      localPreview={localPreview}
      course={companeroDeCaminoCourse}
      lesson={lesson}
      productionVideoUrl={localPreview ? resolveCourseVideo(companeroDeCaminoCourse.slug, lesson.slug) : null}
    />
  );
}
