import { gifts, giftQuestions, type GiftAnswerValue, type GiftKey } from "@/config/gifts";

export type GiftAnswerMap = Record<number, GiftAnswerValue>;

export type GiftScore = {
  gift: GiftKey;
  name: string;
  total: number;
  percentage: number;
  summary: string;
  ministryFit: string[];
  nextStep: string;
};

export type GiftAssessmentResult = {
  topGifts: GiftScore[];
  scores: Record<GiftKey, GiftScore>;
  nextStep: string;
  pastoralNote: string;
};

export function calculateGiftAssessmentResult(answers: GiftAnswerMap): GiftAssessmentResult {
  const scores = gifts.reduce((acc, gift) => {
    const related = giftQuestions.filter((question) => question.gift === gift.key);
    const total = related.reduce((sum, question) => sum + (answers[question.id] ?? 1), 0);
    const percentage = Math.round((total / (related.length * 5)) * 100);

    acc[gift.key] = {
      gift: gift.key,
      name: gift.name,
      total,
      percentage,
      summary: gift.summary,
      ministryFit: gift.ministryFit,
      nextStep: gift.nextStep,
    };

    return acc;
  }, {} as Record<GiftKey, GiftScore>);

  const topGifts = [...gifts]
    .map((gift) => scores[gift.key])
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const primary = topGifts[0];

  return {
    topGifts,
    scores,
    nextStep: primary.nextStep,
    pastoralNote:
      "Este resultado no define tu identidad ni reemplaza el acompañamiento pastoral. Es una guía para conversar, servir con alegría y confirmar tus dones en comunidad.",
  };
}
