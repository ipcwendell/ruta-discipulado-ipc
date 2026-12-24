import { formationCourses } from "@/config/courses";
import { lessonProgressKey } from "@/lib/courseProgress";
import { findRow, firstLessonInvitation, resumeLabel, type Catalog } from "@/lib/formation";

export function formationPath(catalog: Catalog | null, selected: string | null, previewDone?: string[]) {
  const progress = catalog?.progress ?? [];
  const completedLesson = (course: string, lesson: string) => previewDone
    ? previewDone.includes(lessonProgressKey(course, lesson))
    : findRow(progress, course, lesson)?.quiz_score === 10;
  const courses = formationCourses.map(course => {
    const remaining = course.lessons.filter(lesson => !completedLesson(course.slug, lesson.slug));
    return { course, completed: course.lessons.length - remaining.length, nextLesson: remaining.at(0) };
  });

  // The server returns the most recent checkpoint first. Opening a specific series takes priority.
  const latest = progress.find(row => row.quiz_score === 10 || resumeLabel(row));
  const active = courses.find(item => item.course.slug === selected)
    ?? courses.find(item => item.course.slug === latest?.course_slug)
    ?? courses[0];
  const { course, completed, nextLesson } = active;
  const publication = (slug: string) => findRow(catalog?.publications ?? [], course.slug, slug);
  const available = (slug: string) => !!previewDone || !!publication(slug);
  const resume = nextLesson ? resumeLabel(findRow(progress, course.slug, nextLesson.slug)) : "";
  const totalCompleted = courses.reduce((sum, item) => sum + item.completed, 0);
  const name = catalog?.displayName ? `, ${catalog.displayName}` : "";

  function welcome() {
    if (!nextLesson) {
      const index = courses.indexOf(active);
      const next = courses.slice(index + 1).find(item => item.nextLesson) ?? courses.find(item => item.nextLesson);
      if (!next) return {
        heading: `¡Lo lograste${name}!`,
        message: `Completaste las ${totalCompleted} lecciones de Formación IPC. ¿Con quién te gustaría compartir lo que aprendiste?`,
        action: "progress" as const,
        label: "Ver mi progreso",
      };
      const inProgress = progress.some(row => row.course_slug === next.course.slug && (row.quiz_score === 10 || resumeLabel(row)));
      return {
        heading: `¡Lo lograste${name}!`,
        message: `Completaste «${course.title}». ${inProgress ? "Retoma" : "Tu siguiente serie es"} «${next.course.title}».`,
        action: "series" as const,
        slug: next.course.slug,
        label: inProgress ? "Retomar la serie" : "Ver siguiente serie",
      };
    }

    const heading = latest ? `¡Qué bueno verte de nuevo${name}!` : `¡Bienvenido${name || " a IPC"}!`;
    const invitation = !latest && firstLessonInvitation(catalog?.stage, course.slug, nextLesson.slug);
    const intro = invitation || (!latest ? "Nos alegra acompañarte en este camino de fe."
      : completed ? `Has completado ${completed} de ${course.lessons.length} lecciones.` : "");
    if (!available(nextLesson.slug)) return {
      heading,
      message: `${intro} Lee ${nextLesson.passage.reference} en «${nextLesson.title}».`.trim(),
      action: "reading" as const,
      label: "Ver guía de lectura",
    };
    const prompt = resume ? "Retoma" : completed ? "Tu próxima lección es" : "Comienza con";
    return {
      heading,
      message: `${intro} ${prompt} «${nextLesson.title}».`.trim(),
      action: "lesson" as const,
      slug: nextLesson.slug,
      label: resume || (invitation ? "Comenzar mi formación" : completed ? "Continuar mi formación" : latest ? "Comenzar serie" : "Comenzar mi primera lección"),
    };
  }

  return {
    ...active, courses, completedLesson, totalCompleted, publication, available, resume,
    welcome: catalog?.email ? welcome() : null,
  };
}
