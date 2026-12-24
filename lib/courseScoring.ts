import type { CourseLesson } from "@/config/courses";

export type LessonAnswerMap = Record<string, number>;

export function evaluateLessonQuiz(lesson: CourseLesson, answers: LessonAnswerMap) {
  const results = lesson.quiz.map((question) => ({
    id: question.id,
    correct: answers[question.id] === question.correctIndex,
    explanation: question.explanation,
  }));
  const correctCount = results.filter((item) => item.correct).length;

  return {
    correctCount,
    total: lesson.quiz.length,
    score: correctCount * 2,
    passed: correctCount === lesson.quiz.length,
    results,
  };
}
