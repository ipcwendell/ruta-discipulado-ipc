import test from "node:test";
import assert from "node:assert/strict";
import { questions } from "../config/discipleship.ts";
import { giftQuestions } from "../config/gifts.ts";
import { calculateGiftAssessmentResult, type GiftAnswerMap } from "../lib/giftScoring.ts";
import { calculateAssessmentResult, type AnswerMap } from "../lib/scoring.ts";

function filled(value: 0 | 1 | 2 | 3): AnswerMap {
  return Object.fromEntries(questions.map((question) => [question.id, value])) as AnswerMap;
}

test("classifies the most advanced consecutive established stage", () => {
  const answers = filled(2);
  const result = calculateAssessmentResult(answers);
  assert.equal(result.stageName, "MULTIPLICANDO");
});

test("does not skip belonging when membership critical question is missing", () => {
  const answers = filled(3);
  answers[10] = 0;
  const result = calculateAssessmentResult(answers);
  assert.equal(result.stageName, "EXPLORANDO");
  assert.match(result.nextStep, /pertenencia/i);
});

test("requires service critical question before serving is established", () => {
  const answers = filled(2);
  answers[11] = 0;
  const result = calculateAssessmentResult(answers);
  assert.equal(result.stageName, "PERTENECIENDO");
});

test("ranks the highest spiritual gift first", () => {
  const answers = Object.fromEntries(
    giftQuestions.map((question) => [question.id, question.gift === "hospitalidad" ? 5 : 2]),
  ) as GiftAnswerMap;
  const result = calculateGiftAssessmentResult(answers);

  assert.equal(result.topGifts[0].gift, "hospitalidad");
  assert.equal(result.topGifts[0].percentage, 100);
});
