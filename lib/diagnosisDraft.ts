import type { AnswerValue } from "@/config/discipleship";

export const diagnosisVersion = 2;
export const revisionNotice = "Actualizamos las preguntas y sus opciones. Conservamos tus datos. Vuelve a responder desde la primera pregunta.";

type Progress = {
  version?: number;
  step: number;
  answers: Record<number, AnswerValue>;
  previousAnswers?: Record<number, AnswerValue>;
};

// A value like 3 used to mean mentoring others, not how often someone does a task.
export function restoreDiagnosis(draft: Progress): Progress {
  if (draft.version === diagnosisVersion) return draft;
  return {
    version: diagnosisVersion,
    step: 0,
    answers: {},
    previousAnswers: Object.keys(draft.answers).length ? draft.answers : undefined,
  };
}
