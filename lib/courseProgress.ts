export type CourseProgress = {
  learnerToken: string;
  completedLessons: string[];
  quizScores: Record<string, number>;
  lastLesson: string | null;
};

const storageKey = "ipc-formacion-progress";
const companionLegacyLessons = new Set([
  "clamamos-a-dios",
  "conocemos-a-cristo",
  "caminamos-en-el-espiritu",
  "compartimos-lo-recibido",
]);

export function lessonProgressKey(courseSlug: string, lessonSlug: string) {
  return `${courseSlug}:${lessonSlug}`;
}

function migrateProgressKey(key: string) {
  const namespaced = key.includes(":") ? key : lessonProgressKey("conoce-ipc", key);
  const [courseSlug, lessonSlug] = namespaced.split(":");
  if (courseSlug === "conoce-ipc" && companionLegacyLessons.has(lessonSlug)) {
    return lessonProgressKey("companero-de-camino", lessonSlug);
  }
  return namespaced;
}

export function isLessonComplete(progress: CourseProgress | null, courseSlug: string, lessonSlug: string) {
  return Boolean(progress?.completedLessons.includes(lessonProgressKey(courseSlug, lessonSlug)));
}

function emptyProgress(): CourseProgress {
  return {
    learnerToken: crypto.randomUUID(),
    completedLessons: [],
    quizScores: {},
    lastLesson: null,
  };
}

export function readCourseProgress(): CourseProgress {
  if (typeof window === "undefined") {
    return {
      learnerToken: "",
      completedLessons: [],
      quizScores: {},
      lastLesson: null,
    };
  }

  try {
    const stored = window.localStorage.getItem(storageKey);
    if (!stored) {
      const initial = emptyProgress();
      window.localStorage.setItem(storageKey, JSON.stringify(initial));
      return initial;
    }
    const parsed = { ...emptyProgress(), ...JSON.parse(stored) } as CourseProgress;
    const completedLessons = parsed.completedLessons.map(migrateProgressKey);
    const quizScores = Object.fromEntries(Object.entries(parsed.quizScores).map(([key, score]) => [
      migrateProgressKey(key),
      score,
    ]));
    const lastLesson = parsed.lastLesson ? migrateProgressKey(parsed.lastLesson) : null;
    const migrated = { ...parsed, completedLessons, quizScores, lastLesson };
    window.localStorage.setItem(storageKey, JSON.stringify(migrated));
    return migrated;
  } catch {
    return emptyProgress();
  }
}

export function saveCourseProgress(progress: CourseProgress) {
  window.localStorage.setItem(storageKey, JSON.stringify(progress));
}

export function completeLesson(courseSlug: string, lessonSlug: string, score: number) {
  const current = readCourseProgress();
  const key = lessonProgressKey(courseSlug, lessonSlug);
  const completedLessons = current.completedLessons.includes(key)
    ? current.completedLessons
    : [...current.completedLessons, key];
  const updated: CourseProgress = {
    ...current,
    completedLessons,
    quizScores: { ...current.quizScores, [key]: score },
    lastLesson: key,
  };
  saveCourseProgress(updated);
  return updated;
}

