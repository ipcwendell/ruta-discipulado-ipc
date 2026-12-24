import { z } from "zod";
import { formationCourses, getCourseLesson } from "@/config/courses";
import { stages, type StageKey } from "@/config/discipleship";
import { evaluateLessonQuiz } from "@/lib/courseScoring";

export type LessonRef = { course_slug: string; lesson_slug: string };
export const lessonResponses = [
  { value: "continue", label: "Comprendo esta enseñanza y estoy de acuerdo." },
  { value: "questions", label: "Comprendo esta enseñanza, pero tengo preguntas." },
  { value: "disagree", label: "Comprendo esta enseñanza, pero todavía no estoy de acuerdo." },
] as const;
export type LessonResponse = typeof lessonResponses[number]["value"];
export const conversationLimit = 600;
export function requestsConversation(response?: LessonResponse | "") {
  return response === "questions" || response === "disagree";
}
export type Publication = LessonRef & { duration_seconds: number };
export type VideoRecord = LessonRef & {
  published_uid: string | null;
  draft_uid: string | null;
  duration_seconds: number | null;
};
export type Checkpoint = LessonRef & {
  position_seconds: number;
  watched: boolean;
  reading_confirmed: boolean;
  quiz_score: number | null;
  wants_help?: boolean;
};
export type Catalog = {
  email: string | null;
  displayName: string;
  needsDiagnosis?: boolean;
  stage?: StageKey;
  progress: Checkpoint[];
  publications: Publication[];
};
export type Playback = { url: string; uid: string; userId: string; saved: Checkpoint | null; nextAvailable: boolean };
export type Draft = { state: "ready" | "processing" | "failed"; duration: number; url?: string };
export type VideoLibrary = { videos: VideoRecord[]; connected: boolean; connectionError?: string };

export function participantName(value: unknown) {
  if (typeof value !== "string") return "";
  const name = value.trim().replace(/\s+/g, " ");
  return name.length <= 40 && !name.includes("@") ? name : "";
}

export function resumeLabel(checkpoint?: Checkpoint) {
  if (!checkpoint || checkpoint.quiz_score === 10) return "";
  if (checkpoint.reading_confirmed) return "Continuar con el quiz";
  if (checkpoint.watched) return "Continuar con la lectura";
  const seconds = checkpoint.position_seconds;
  if (!seconds) return "";
  return `Retomar en ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function findRow<T extends LessonRef>(rows: T[], course: string, lesson: string) {
  return rows.find(row => row.course_slug === course && row.lesson_slug === lesson);
}

export function firstLessonInvitation(stage: StageKey | undefined, course: string, lesson: string) {
  const first = formationCourses[0];
  if (course !== first.slug || lesson !== first.lessons[0].slug) return;
  return stages.find(item => item.key === stage)?.formationInvitation;
}

export function canStart(progress: Checkpoint[], course: string, lesson: string) {
  const completed = (c: string, l: string) => findRow(progress, c, l)?.quiz_score === 10;
  // Previously passed lessons remain available for review, even if the order changes.
  let allPreviousPassed = true;
  for (const series of formationCourses) {
    for (const item of series.lessons) {
      if (series.slug === course && item.slug === lesson) return allPreviousPassed || completed(course, lesson);
      if (!completed(series.slug, item.slug)) allPreviousPassed = false;
    }
  }
  return false;
}

export const lessonRef = z.object({
  course: z.string(), lesson: z.string(),
}).refine(({ course, lesson }) => !!getCourseLesson(course, lesson));

const uid = z.string().regex(/^[a-f0-9]{32}$/);
export const videoAction = z.intersection(lessonRef, z.discriminatedUnion("action", [
  z.object({ action: z.literal("upload"), size: z.number().int().positive().max(5 * 1024 ** 3) }),
  z.object({ action: z.enum(["preview", "publish", "retire"]), uid }),
]));
export const checkpointInput = lessonRef.safeExtend({
  uid,
  seconds: z.number().int().min(0).max(3600),
  watched: z.boolean(),
  read: z.boolean(),
  answers: z.record(z.string(), z.number().int().nonnegative()).optional(),
  response: z.enum(["continue", "questions", "disagree"]).optional(),
  comment: z.string().trim().max(conversationLimit).refine(value => !value.includes("\0")).optional(),
}).strict().refine(input => !input.comment || (!!input.answers && requestsConversation(input.response)));

export function gradeCheckpoint(input: z.infer<typeof checkpointInput>, duration: number) {
  const lesson = getCourseLesson(input.course, input.lesson);
  if (!lesson || input.seconds > duration + 1 || (input.watched && input.seconds < duration - 2)
    || (input.read && !input.watched)) return null;
  if (input.answers && (!input.read || !input.response || !evaluateLessonQuiz(lesson, input.answers).passed)) return null;
  return {
    course_slug: input.course, lesson_slug: input.lesson, video_uid: input.uid,
    position_seconds: Math.min(duration, input.seconds), watched: input.watched,
    reading_confirmed: input.read, quiz_score: input.answers ? 10 : null,
    wants_help: !!input.answers && requestsConversation(input.response),
  };
}
