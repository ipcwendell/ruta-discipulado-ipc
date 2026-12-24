import { notFound } from "next/navigation";
import { LessonAccess } from "@/components/LessonAccess";
import { enQueCreemosCourse, enQueCreemosLessons, getCourseLesson } from "@/config/courses";
import { resolveCourseVideo } from "@/lib/courseVideo";
import { localPreview } from "@/lib/formationServer";

export function generateStaticParams() {
  return enQueCreemosLessons.map((lesson) => ({ lesson: lesson.slug }));
}

export default async function DoctrineLessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson: slug } = await params;
  const lesson = getCourseLesson(enQueCreemosCourse.slug, slug);
  if (!lesson) notFound();
  return (
    <LessonAccess
      localPreview={localPreview}
      course={enQueCreemosCourse}
      lesson={lesson}
      productionVideoUrl={localPreview ? resolveCourseVideo(enQueCreemosCourse.slug, lesson.slug) : null}
    />
  );
}
