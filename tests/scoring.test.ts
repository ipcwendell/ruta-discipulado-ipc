import test from "node:test";
import assert from "node:assert/strict";
import { criticalQuestionIds, getQuestionAnswerOptions, questions, stages } from "../config/discipleship";
import { diagnosisVersion, restoreDiagnosis } from "../lib/diagnosisDraft";
import { sampleAnswers } from "../components/JourneyPreview";
import { giftQuestions } from "../config/gifts";
import { calculateGiftAssessmentResult, type GiftAnswerMap } from "../lib/giftScoring";
import { calculateAssessmentResult, type AnswerMap } from "../lib/scoring";
import {
  companeroDeCaminoLessons,
  conoceIpcLessons,
  enQueCreemosLessons,
  formationCourses,
} from "../config/courses";
import { evaluateLessonQuiz } from "../lib/courseScoring";
import { lessonProgressKey } from "../lib/courseProgress";
import { canStart, checkpointInput, gradeCheckpoint, lessonResponses, participantName, resumeLabel, videoAction } from "../lib/formation";
import { conversationAction } from "../lib/conversations";
import { emailOrigin, sendConversationNotification, sendParticipantResult } from "../lib/email";
import { recordingScript } from "../lib/recordingScript";
import { formationPath } from "../lib/formationPath";
import { demoAccount, demoProgress, journeyStatus, syllabus } from "../lib/journey";
import { assessmentPayloadSchema } from "../lib/validation";
import type { Catalog } from "../lib/formation";
import { lessonReadings } from "../config/lessonReadings";
import { renderToStaticMarkup } from "react-dom/server";

test("the native NBLA readings match every assigned verse, in order and without gaps or extras", () => {
  const readings = formationCourses.flatMap(course => course.lessons.map(lesson => lesson.passage.readings));
  assert.deepEqual(readings[0], ["Mateo 28:18-20", "Hechos 1:8"]);
  assert.deepEqual(readings.at(-2), ["Gálatas 5:16, 22-25", "Romanos 8:14"]);
  assert.deepEqual(readings.at(-1), ["Mateo 10:8", "1 Pedro 4:10", "2 Corintios 9:7"]);
  assert.deepEqual(Object.keys(lessonReadings).sort(), readings.flat().sort());
  const counts = readings.map(group => group.reduce((total, reference) => {
    const expected = reference.split(":")[1].split(",").flatMap(range => {
      const [start, end = start] = range.split(/[-–]/).map(Number);
      return Array.from({ length: end - start + 1 }, (_, index) => start + index);
    });
    const verses = lessonReadings[reference].flatMap(paragraph => {
      assert.ok(Object.keys(paragraph).length, reference);
      return Object.entries(paragraph);
    });
    assert.deepEqual(verses.map(([number]) => Number(number)), expected, reference);
    for (const [number, text] of verses) {
      assert.ok(renderToStaticMarkup(text).trim(), reference + " v." + number);
    }
    return total + verses.length;
  }, 0));
  assert.deepEqual(counts, [4, 6, 5, 7, 2, 1, 2, 3, 10, 4, 2, 23, 4, 5, 6, 3]);
});

test("only uses a participant's chosen name for greetings", () => {
  assert.equal(participantName("  María   José "), "María José");
  for (const value of [null, {}, "p@example.org", "x".repeat(41)]) {
    assert.equal(participantName(value), "");
  }
});

test("resumes the saved step and never labels a passed lesson as in progress", () => {
  const checkpoint = { course_slug: "conoce-ipc", lesson_slug: conoceIpcLessons[0].slug,
    position_seconds: 125, watched: false, reading_confirmed: false, quiz_score: null };
  assert.equal(resumeLabel(), "");
  assert.equal(resumeLabel(checkpoint), "Retomar en 2:05");
  assert.equal(resumeLabel({ ...checkpoint, watched: true }), "Continuar con la lectura");
  const read = { ...checkpoint, watched: true, reading_confirmed: true };
  assert.equal(resumeLabel(read), "Continuar con el quiz");
  assert.equal(resumeLabel({ ...read, quiz_score: 10 }), "");
});

const published = formationCourses.flatMap(course => course.lessons.map(lesson => ({
  course_slug: course.slug, lesson_slug: lesson.slug, duration_seconds: 360,
})));
const member: Catalog = { email: "test@example.org", displayName: "María", publications: published, progress: [] };
const passedLessons = published.map(({ course_slug, lesson_slug }) => ({
  course_slug, lesson_slug, position_seconds: 360, watched: true, reading_confirmed: true, quiz_score: 10,
}));

test("welcomes the participant by name, keeping account information out of the prompt", () => {
  const firstVisit = formationPath(member, null).welcome;
  assert.equal(firstVisit?.heading, "¡Bienvenido, María!");
  assert.equal(firstVisit?.action, "lesson");
  assert.equal(firstVisit?.label, "Comenzar mi primera lección");
  assert.equal(formationPath({ ...member, displayName: "" }, null).welcome?.heading, "¡Bienvenido a IPC!");
  assert.equal(formationPath({ ...member, email: null }, null).welcome, null);
  assert.equal(formationPath(null, null, []).welcome, null);
});

test("resumes a partial lesson even at 0%, respecting explicit series selection", () => {
  const saved = { ...passedLessons[4], position_seconds: 125, watched: false, reading_confirmed: false, quiz_score: null };
  const returning = { ...member, progress: [saved, passedLessons[0]] };
  const path = formationPath(returning, null);
  assert.equal(path.course.slug, saved.course_slug);
  assert.equal(path.completed, 0);
  assert.equal(path.welcome?.heading, "¡Qué bueno verte de nuevo, María!");
  assert.equal(path.welcome?.label, "Retomar en 2:05");
  const selected = formationPath(returning, "conoce-ipc");
  assert.equal(selected.welcome?.slug, conoceIpcLessons[1].slug);
  assert.match(selected.welcome!.message, /1 de 4/);
});

test("offers a reading for the first unpublished step without skipping or approving it", () => {
  const pending = formationPath({ ...member, progress: [passedLessons[0]], publications: published.slice(2) }, null);
  assert.equal(pending.welcome?.action, "reading");
  assert.ok(pending.welcome?.message.includes(conoceIpcLessons[1].passage.reference));
  assert.equal(pending.completed, 1);
  assert.equal(pending.nextLesson, conoceIpcLessons[1]);
});

test("celebrates completion and suggests only unfinished series or the final progress report", () => {
  const done = { ...member, progress: passedLessons.slice(0, 4) };
  const next = formationPath(done, "conoce-ipc").welcome;
  assert.equal(next?.action, "series");
  assert.equal(next?.slug, "en-que-creemos");
  assert.equal(next?.heading, "¡Lo lograste, María!");
  const partial = { ...member, progress: passedLessons.filter(item => item.course_slug !== "conoce-ipc") };
  assert.equal(formationPath(partial, "companero-de-camino").welcome?.slug, "conoce-ipc");
  const complete = formationPath({ ...member, progress: passedLessons }, "conoce-ipc");
  assert.equal(complete.welcome?.action, "progress");
  assert.ok(complete.welcome?.message.includes(String(published.length)));
});

test("the narrator gets each lesson's six blocks and Scripture cue without the quiz", () => {
  const files = new Set<string>();
  for (const course of formationCourses) {
    for (const lesson of course.lessons) {
      const { filename, text } = recordingScript(course, lesson);
      assert.equal(files.has(filename), false);
      files.add(filename);
      assert.equal(text.match(/^BLOQUE /gm)?.length, 6);
      const marker = text.indexOf("LECTURA BÍBLICA EN VIDEO");
      assert.ok(marker > text.indexOf("BLOQUE 2") && marker < text.indexOf("BLOQUE 3"));
      assert.ok(text.slice(marker).includes(lesson.passage.reference));
      assert.ok(lesson.quiz.every(item => !text.includes(item.prompt)));
    }
  }
  assert.equal(files.size, 16);
});

function filled(value: 0 | 1 | 2 | 3): AnswerMap {
  return Object.fromEntries(questions.map((question) => [question.id, value])) as AnswerMap;
}

test("the personal route starts with a diagnosis and connects all three series to service", () => {
  const account = demoAccount("ana@example.org");
  assert.equal(journeyStatus(account).action.href, "/diagnostico");
  assert.equal(syllabus.length, 16);
  const diagnosis = calculateAssessmentResult(filled(0));
  for (const count of [0, 4, 11, 15]) {
    const state = journeyStatus({ ...account, diagnosis, progress: demoProgress(count) });
    const next = published[count];
    assert.equal(state.action.href, `/formacion/${next.course_slug}/${next.lesson_slug}`);
    assert.equal(state.done, count);
  }
  const completed = { ...account, diagnosis, progress: demoProgress(16) };
  assert.equal(journeyStatus(completed).percent, 100);
  assert.equal(journeyStatus(completed).action.href, "/dones");
  const gifts = calculateGiftAssessmentResult({});
  assert.equal(journeyStatus({ ...completed, gifts }).action.href, "/mi-ruta/mision");
  assert.equal(diagnosis.currentStage, "explorando");
});

test("all five stages get a personal invitation to the same first lesson, with or without its video", () => {
  const invitations = new Set<string>();
  for (const [i, stage] of stages.entries()) {
    const answers: AnswerMap = {};
    for (const q of questions) answers[q.id] = stages.slice(0, i + 1).some(s => s.key === q.stage) ? 3 : 0;
    const diagnosis = calculateAssessmentResult(answers);
    assert.equal(diagnosis.currentStage, stage.key);
    invitations.add(stage.formationInvitation);
    for (const publications of [published.slice(1), published]) {
      const path = journeyStatus({ ...member, diagnosis, publications });
      assert.equal(path.invitation, stage.formationInvitation);
      assert.equal(path.next?.course.title, "Conoce IPC");
      assert.equal(path.next?.lesson.title, "Una iglesia para las naciones");
      assert.equal(path.action.label, "Comenzar mi formación");
      assert.equal(path.action.href, publications === published
        ? "/formacion/conoce-ipc/una-iglesia-para-las-naciones" : "/mi-ruta/lectura");
      const welcome = formationPath({ ...member, stage: stage.key, publications }, null).welcome!;
      assert.ok(welcome.message.includes(stage.formationInvitation));
      assert.doesNotMatch(welcome.message, /preparamos|preparando|próximamente/i);
      assert.equal(welcome.action, publications === published ? "lesson" : "reading");
    }
  }
  assert.equal(invitations.size, 5);
});

test("publication switches each guide to its own lesson without changing scores or skipping steps", () => {
  const diagnosis = calculateAssessmentResult(filled(3));
  for (const [index, lesson] of published.entries()) {
    const progress = demoProgress(index);
    const account = { ...member, diagnosis, progress, publications: published.filter(item => item !== lesson) };
    const guide = journeyStatus(account);
    assert.equal(guide.action.href, "/mi-ruta/lectura");
    assert.equal(guide.next?.lesson_slug, lesson.lesson_slug);
    assert.equal(guide.done, index);
    if (index) assert.equal(guide.invitation, undefined);
    const released = journeyStatus({ ...account, publications: published });
    assert.equal(released.action.href, `/formacion/${lesson.course_slug}/${lesson.lesson_slug}`);
    assert.equal(released.done, index);
    assert.equal(guide.percent, released.percent);
  }
});

test("a first lesson already in progress takes priority over the initial invitation", () => {
  const diagnosis = calculateAssessmentResult(filled(3));
  const progress = [{ ...passedLessons[0], quiz_score: null, watched: false, reading_confirmed: false, position_seconds: 125 }];
  const state = journeyStatus({ ...member, diagnosis, progress });
  assert.equal(state.invitation, undefined);
  assert.equal(state.action.label, "Retomar en 2:05");
  const welcome = formationPath({ ...member, stage: diagnosis.currentStage, progress }, null).welcome!;
  assert.equal(welcome.label, state.action.label);
  assert.ok(!welcome.message.includes(stages[4].formationInvitation));
});

test("the personal route resumes the first gap and never skips unpublished lessons", () => {
  const account = { ...demoAccount("ana@example.org"), diagnosis: calculateAssessmentResult(filled(3)) };
  const incomplete = { ...passedLessons[1], watched: false, reading_confirmed: false, position_seconds: 125, quiz_score: null };
  const progress = [passedLessons[0], passedLessons[2], incomplete];
  assert.equal(journeyStatus({ ...account, progress }).action.label, "Retomar en 2:05");
  const state = journeyStatus({ ...account, progress, publications: published.slice(2) });
  assert.equal(state.next?.lesson_slug, incomplete.lesson_slug);
  assert.equal(state.done, 2);
  assert.equal(state.action.href, "/mi-ruta/lectura");
  const [first, ...rest] = passedLessons;
  const retry = journeyStatus({ ...account, progress: [{ ...first, quiz_score: 8 }, ...rest] });
  assert.equal(retry.action.label, "Continuar con el quiz");
  assert.equal(retry.done, 15);
});

test("the diagnosis requires consent and a real option for each question", () => {
  const payload = { participantName: "Ana García", phone: "555-0100", membershipStatus: "No", consent: true, answers: filled(3) };
  assert.equal(assessmentPayloadSchema.safeParse(payload).success, true);
  assert.equal(assessmentPayloadSchema.safeParse({ ...payload, consent: false }).success, false);
  assert.equal(assessmentPayloadSchema.safeParse({ ...payload, answers: { ...payload.answers, 2: 1 } }).success, false);
});

test("all 25 prompts accept their own scale and keep the critical steps", () => {
  assert.deepEqual(questions.map(q => q.id), Array.from({ length: 25 }, (_, i) => i + 1));
  assert.deepEqual(criticalQuestionIds, [5, 10, 11, 19, 21]);
  const participant = { participantName: "Ana García", phone: "555-0100", consent: true };
  for (const q of questions) {
    const options = getQuestionAnswerOptions(q);
    const values = options.map(o => o.value);
    assert.equal(values[0], 0);
    assert.equal(values.at(-1), 3);
    assert.equal(new Set(options.map(o => o.label)).size, options.length);
    assert.deepEqual(values, Array.from(new Set(values)).sort());
    for (const value of [0, 1, 2, 3] as const) {
      const answers = { ...filled(0), [q.id]: value };
      assert.equal(assessmentPayloadSchema.safeParse({ ...participant, answers }).success, values.includes(value), q.text);
    }
  }
  assert.deepEqual(getQuestionAnswerOptions(questions[11]).map(o => o.label),
    ["Nunca o casi nunca", "A veces", "La mayoría de las veces", "Siempre"]);
  const example = assessmentPayloadSchema.parse({ ...participant, answers: sampleAnswers(false) });
  assert.equal(calculateAssessmentResult(example.answers).currentStage, "sirviendo");
});

test("ongoing accompaniment, not an isolated conversation, establishes the leadership step", () => {
  for (const value of [0, 1, 2, 3] as const) {
    const result = calculateAssessmentResult({ ...filled(3), 19: value });
    assert.equal(result.stageScores.liderando.established, value >= 2);
  }
});

test("question 10 alone determines membership and only a confirmed yes enables belonging", () => {
  for (const [value, status] of [[0, "No"], [1, "No estoy seguro"], [3, "Si"]] as const) {
    const parsed = assessmentPayloadSchema.parse({
      participantName: "Ana García", phone: "555-0100", consent: true, membershipStatus: "Si",
      answers: { ...filled(3), 10: value },
    });
    assert.equal(parsed.membershipStatus, status);
    assert.equal(calculateAssessmentResult(parsed.answers).stageScores.perteneciendo.established, value === 3);
  }
});

test("only resumes answers recorded with the current diagnosis scale", () => {
  const draft = { step: 12, answers: { 12: 1 as const } };
  assert.deepEqual(restoreDiagnosis(draft), {
    version: diagnosisVersion, step: 0, answers: {}, previousAnswers: draft.answers,
  });
  const current = { ...draft, version: diagnosisVersion };
  assert.deepEqual(restoreDiagnosis(current), current);
});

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

test("requires a perfect 10 out of 10 to complete a lesson", () => {
  const lesson = conoceIpcLessons[0];
  const answers = Object.fromEntries(lesson.quiz.map((question) => [question.id, question.correctIndex]));
  const passed = evaluateLessonQuiz(lesson, answers);

  assert.equal(passed.score, 10);
  assert.equal(passed.passed, true);

  answers[lesson.quiz[0].id] = (lesson.quiz[0].correctIndex + 1) % lesson.quiz[0].options.length;
  const retry = evaluateLessonQuiz(lesson, answers);
  assert.equal(retry.score, 8);
  assert.equal(retry.passed, false);
});

test("loads the complete doctrine series from the canonical document", () => {
  assert.equal(formationCourses.length, 3);
  assert.equal(enQueCreemosLessons.length, 7);

  for (const lesson of enQueCreemosLessons) {
    assert.equal(lesson.scenes.length, 6);
    assert.equal(lesson.quiz.length, 5);
    assert.ok(lesson.passage.reference);
    assert.ok(lesson.practice);

    const answers = Object.fromEntries(lesson.quiz.map((question) => [question.id, question.correctIndex]));
    assert.equal(evaluateLessonQuiz(lesson, answers).score, 10);
  }
});

test("separates the companion path into a complete third series", () => {
  assert.equal(conoceIpcLessons.length, 4);
  assert.equal(companeroDeCaminoLessons.length, 5);
  assert.equal(companeroDeCaminoLessons[0].slug, "un-companero-de-camino");
  assert.deepEqual(
    companeroDeCaminoLessons.slice(1).map((lesson) => lesson.slug),
    ["clamamos-a-dios", "conocemos-a-cristo", "caminamos-en-el-espiritu", "compartimos-lo-recibido"],
  );

  for (const lesson of companeroDeCaminoLessons) {
    assert.equal(lesson.scenes.length, 6);
    assert.equal(lesson.quiz.length, 5);
    assert.ok(lesson.passage.reference);
  }
});

const first = conoceIpcLessons[0];
const checkpoint = {
  course: "conoce-ipc", lesson: first.slug, uid: "a".repeat(32),
  seconds: 330, watched: true, read: true, response: "continue",
  answers: Object.fromEntries(first.quiz.map(q => [q.id, q.correctIndex])),
} as const;

test("accepts only valid lesson references, without identity or score supplied by the client", () => {
  assert.ok(checkpointInput.safeParse(checkpoint).success);
  for (const change of [{ course: "companero-de-camino" }, { quizScore: 10 }, { user_id: "someone" }, { uid: "" }]) {
    assert.equal(checkpointInput.safeParse({ ...checkpoint, ...change }).success, false);
  }
});

test("regrades the answers and requires the end of the video, reading and a personal response", () => {
  assert.equal(gradeCheckpoint(checkpoint, 330)?.quiz_score, 10);
  assert.equal(gradeCheckpoint({ ...checkpoint, response: "questions" }, 330)?.wants_help, true);
  for (const change of [{ seconds: 2 }, { seconds: 900 }, { watched: false }, { read: false },
    { response: undefined }, { answers: {} }, { answers: { ...checkpoint.answers, [first.quiz[0].id]: 99 } }]) {
    assert.equal(gradeCheckpoint({ ...checkpoint, ...change }, 330), null);
  }
});

test("all three responses allow advancement, but only a passed quiz can request a conversation", () => {
  assert.deepEqual(lessonResponses.map(r => r.value), ["continue", "questions", "disagree"]);
  for (const { value: response } of lessonResponses) {
    const input = checkpointInput.parse({ ...checkpoint, response });
    const saved = gradeCheckpoint(input, 330)!;
    assert.equal(saved.quiz_score, 10);
    assert.equal(saved.wants_help, response !== "continue");
    assert.ok(canStart([saved], checkpoint.course, conoceIpcLessons[1].slug));
    assert.equal(gradeCheckpoint({ ...input, answers: {} }, 330), null);
  }
  const request = { ...checkpoint, response: "disagree", comment: "  ¿Podemos hablar?  " };
  assert.equal(checkpointInput.parse(request).comment, "¿Podemos hablar?");
  for (const change of [{ comment: "a".repeat(601) }, { response: "continue" }, { answers: undefined },
    { comment: 21 }, { response: "other" }, { leader: "Test" }]) {
    assert.equal(checkpointInput.safeParse({ ...request, ...change }).success, false);
  }
});

test("pastoral conversations require an owner after assignment and reject invalid updates", () => {
  const base = { id: "11111111-1111-4111-8111-111111111111", action: "save", revision: 0 };
  for (const status of ["Pendiente", "Asignado", "Contactado", "Resuelto"]) {
    for (const leader of ["  ", "Lucía"]) {
      assert.equal(conversationAction.safeParse({ ...base, changes: { status, leader } }).success,
        (status === "Pendiente") === (leader.trim() === ""));
    }
  }
  assert.equal(conversationAction.safeParse({ ...base, changes: { status: "Cerrado", leader: "Lucía" } }).success, false);
  assert.equal(conversationAction.safeParse({ ...base, changes: { status: "Resuelto", leader: "Lucía", comment: "borrar" } }).success, false);
});

test("IPC email uses production links and keeps participant results separate from pastoral notices", async t => {
  const old = {
    RESEND_API_KEY: process.env.RESEND_API_KEY, RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  };
  t.after(() => {
    for (const [key, value] of Object.entries(old)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const item = { id: "test", course_slug: checkpoint.course, lesson_slug: first.slug,
    participant: { participant_name: "Ana <test>", phone: "555-0100" }, comment: "Texto privado", reason: "disagree" };
  const messages: Request[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    messages.push(new Request(url, init));
    return Response.json({ id: "test-email" });
  });
  delete process.env.RESEND_API_KEY;
  assert.equal(await sendConversationNotification(item), false);
  assert.equal(messages.length, 0);
  process.env.VERCEL_PROJECT_PRODUCTION_URL = "ruta-discipulado-ipc.vercel.app";
  process.env.NEXT_PUBLIC_APP_URL = "https://formacion.example.org/";
  assert.equal(emailOrigin(), "https://formacion.example.org");
  process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
  assert.equal(emailOrigin(), "https://ruta-discipulado-ipc.vercel.app");
  process.env.RESEND_API_KEY = "re_test";
  process.env.RESEND_FROM_EMAIL = "test@example.org";
  assert.equal(await sendConversationNotification(item), true);
  assert.equal(messages[0].headers.get("idempotency-key"), "ipc-conversation/test");
  const message = await messages[0].json();
  assert.equal(message.to, "info@ipcwendell.com");
  assert.ok(message.html.includes(first.title));
  assert.match(message.html, /Ana &lt;test&gt;/);
  assert.match(message.html, /555-0100/);
  assert.ok(message.html.includes("https://ruta-discipulado-ipc.vercel.app/admin/seguimiento"));
  assert.doesNotMatch(JSON.stringify(message), /Texto privado|disagree/);
  const result = calculateAssessmentResult(sampleAnswers(false));
  const sent = await sendParticipantResult("ana@example.org", "Ana", result, emailOrigin()!, "private-id", true);
  assert.equal(sent.ok, true);
  const copy = await messages[1].json();
  assert.equal(copy.to, "ana@example.org");
  assert.ok(copy.html.includes("https://ruta-discipulado-ipc.vercel.app/mi-ruta/resultado"));
  assert.doesNotMatch(copy.html, /localhost|private-id|admin\/seguimiento/);
});

test("unlocks in order across series and does not count a playback checkpoint as a pass", () => {
  const saved = gradeCheckpoint({ ...checkpoint, seconds: 40, watched: false, read: false, answers: undefined }, 330)!;
  assert.equal(saved.position_seconds, 40);
  assert.equal(saved.quiz_score, null);
  const passed = gradeCheckpoint(checkpoint, 330)!;
  assert.ok(canStart([], checkpoint.course, first.slug));
  assert.ok(!canStart([saved], checkpoint.course, conoceIpcLessons[1].slug));
  assert.ok(canStart([passed], checkpoint.course, conoceIpcLessons[1].slug));
  assert.ok(!canStart([passed], checkpoint.course, conoceIpcLessons[2].slug));
  assert.ok(!canStart([passed], "en-que-creemos", enQueCreemosLessons[1].slug));
  assert.ok(!canStart([passed], "en-que-creemos", enQueCreemosLessons[0].slug));
  assert.ok(canStart(demoProgress(4), "en-que-creemos", enQueCreemosLessons[0].slug));
  assert.ok(canStart([passedLessons[4]], "en-que-creemos", enQueCreemosLessons[0].slug));
  assert.ok(!canStart([], checkpoint.course, "inventada"));
});

test("rejects invalid upload lengths and requires a Stream ID for publication", () => {
  const upload = { course: checkpoint.course, lesson: first.slug, action: "upload", size: 1024 };
  assert.ok(videoAction.safeParse(upload).success);
  for (const size of [0, -1, 1.5, 5 * 1024 ** 3 + 1]) {
    assert.ok(!videoAction.safeParse({ ...upload, size }).success);
  }
  assert.ok(!videoAction.safeParse({ ...upload, action: "publish" }).success);
  assert.ok(videoAction.safeParse({ ...upload, action: "publish", uid: checkpoint.uid }).success);
});

test("namespaces lesson progress by course", () => {
  assert.equal(
    lessonProgressKey("conoce-ipc", "la-iglesia"),
    "conoce-ipc:la-iglesia",
  );
  assert.notEqual(
    lessonProgressKey("conoce-ipc", "la-iglesia"),
    lessonProgressKey("en-que-creemos", "la-iglesia"),
  );
});
