import { formationCourses, getLessonDurationSeconds } from "@/config/courses";
import { findRow, firstLessonInvitation, resumeLabel, type Catalog, type Checkpoint } from "./formation";
import type { AssessmentResult } from "./scoring";
import type { GiftAssessmentResult } from "./giftScoring";
import type { Conversation } from "./conversations";

export const syllabus = formationCourses.flatMap(course => course.lessons.map(lesson => ({
  course, lesson, course_slug: course.slug, lesson_slug: lesson.slug,
})));

export type Journey = Catalog & {
  userId: string;
  emailAvailable?: boolean;
  diagnosis?: AssessmentResult;
  gifts?: GiftAssessmentResult;
  requested?: boolean;
  demoConversations?: Conversation[];
};

export function journeyStatus(data: Journey) {
  const finished = syllabus.filter(item =>
    findRow(data.progress, item.course_slug, item.lesson_slug)?.quiz_score === 10);
  const next = syllabus.find(item => !finished.includes(item));
  const saved = next && findRow(data.progress, next.course_slug, next.lesson_slug);
  const ready = next && !!findRow(data.publications, next.course_slug, next.lesson_slug);
  const done = finished.length;
  const lessonUrl = next && ready ? `/formacion/${next.course_slug}/${next.lesson_slug}` : null;
  const resume = ready ? resumeLabel(saved) : "";
  const invitation = next && !resume && !done
    ? firstLessonInvitation(data.diagnosis?.currentStage, next.course_slug, next.lesson_slug)
    : undefined;
  const action = !data.diagnosis ? { href: "/diagnostico", label: "Descubrir dónde estoy" }
    : !next ? data.gifts ? { href: "/mi-ruta/mision", label: "Ver mi próximo paso" }
      : { href: "/dones", label: "Descubrir mis dones" }
    : invitation ? { href: lessonUrl ?? "/mi-ruta/lectura", label: "Comenzar mi formación" }
    : !lessonUrl ? { href: "/mi-ruta/lectura", label: "Ver guía de lectura" }
    : { href: lessonUrl, label: resume || "Continuar mi formación" };
  return { next, done, action, ready, invitation, finished, percent: Math.round(done * 100 / syllabus.length) };
}

export function demoAccount(email: string): Journey {
  return {
    email, displayName: "", userId: "demo", progress: [],
    publications: syllabus.map(({ course_slug, lesson_slug, lesson }) => ({
      course_slug, lesson_slug, duration_seconds: getLessonDurationSeconds(lesson),
    })),
  };
}

export function demoProgress(count: number): Checkpoint[] {
  return syllabus.slice(0, count).map(({ course_slug, lesson_slug, lesson }) => ({
    course_slug, lesson_slug, watched: true, reading_confirmed: true,
    position_seconds: getLessonDurationSeconds(lesson), quiz_score: 10,
  })).reverse();
}

export const demoKey = "ipc-prueba-ruta-v1";
export function readDemo(): Journey | null {
  const value = sessionStorage.getItem(demoKey);
  return value ? JSON.parse(value) : null;
}
export function saveDemo(data: Journey) {
  sessionStorage.setItem(demoKey, JSON.stringify(data));
}
export function saveDemoLesson(checkpoint: Checkpoint, request?: Pick<Conversation, "reason" | "comment">) {
  const data = readDemo();
  if (!data) return;
  const previous = findRow(data.progress, checkpoint.course_slug, checkpoint.lesson_slug);
  if (previous?.quiz_score === 10) return;
  if (request && checkpoint.quiz_score === 10 && checkpoint.wants_help) {
    const { course_slug, lesson_slug } = checkpoint;
    const id = course_slug + "/" + lesson_slug;
    data.demoConversations = [{
      id, course_slug, lesson_slug, ...request, assessment_id: "demo",
      participant: { participant_name: data.displayName || "Ana", phone: "555-0100", email: data.email },
      status: "Pendiente", leader: "", revision: 0, created_at: new Date().toISOString(), notification: "demo",
    }, ...(data.demoConversations ?? []).filter(item => item.id !== id)];
  }
  saveDemo({ ...data, progress: [checkpoint, ...data.progress.filter(row => row !== previous)] });
}
