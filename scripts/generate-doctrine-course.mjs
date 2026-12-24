import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const sourcePath = join(root, "docs", "production", "serie-en-que-creemos-ipc.md");
const outputPath = join(root, "config", "doctrine-course.generated.json");
const source = readFileSync(sourcePath, "utf8").replace(/\r\n/g, "\n");

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function requiredMatch(section, pattern, label) {
  const match = section.match(pattern);
  if (!match) throw new Error(`Missing ${label}.`);
  return match[1].trim();
}

function numberedItems(value) {
  return [...value.matchAll(/^\d+\.\s+(.+)$/gm)].map((match) => match[1].trim());
}

const lessonHeadings = [...source.matchAll(/^## Lección (\d+)\. (.+)$/gm)];
if (lessonHeadings.length !== 7) throw new Error(`Expected 7 lessons, found ${lessonHeadings.length}.`);

const lessons = lessonHeadings.map((heading, lessonIndex) => {
  const order = Number(heading[1]);
  const title = heading[2].trim();
  const sectionStart = heading.index;
  const sectionEnd = lessonHeadings[lessonIndex + 1]?.index ?? source.length;
  const section = source.slice(sectionStart, sectionEnd);
  const subtitle = requiredMatch(section, /\*\*Subtítulo:\*\*\s*(.+)/, `subtitle for lesson ${order}`);
  const objective = requiredMatch(section, /\*\*Objetivo principal:\*\*\s*(.+)/, `objective for lesson ${order}`);
  const outcomesSource = requiredMatch(
    section,
    /\*\*Resultados de aprendizaje:\*\*[^\n]*\n\n([\s\S]*?)\n\n\*\*Duración estimada/,
    `learning outcomes for lesson ${order}`,
  );
  const objectives = numberedItems(outcomesSource);
  const passageReference = requiredMatch(section, /\*\*Pasajes principales:\*\*\s*(.+)/, `passages for lesson ${order}`)
    .replace(/\s+Todos aparecen[\s\S]*$/, "")
    .trim();
  const readingReference = requiredMatch(
    section,
    /\[LECTURA BÍBLICA COMPLETA:\s*([^\]]+)\]/,
    `video reading for lesson ${order}`,
  );

  const blocks = [...section.matchAll(
    /^#### Bloque (\d+)\. (.+)\n\n([\s\S]*?)(?=\n#### Bloque |\n### Sugerencias visuales)/gm,
  )].map((match) => ({
    order: Number(match[1]),
    title: match[2].trim(),
    narration: match[3]
      .replace(/^\[LECTURA BÍBLICA COMPLETA:[^\]]+\]\s*$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
  }));

  const visualsSource = requiredMatch(
    section,
    /### Sugerencias visuales\n\n([\s\S]*?)\n\n### Evaluación de comprensión/,
    `visual suggestions for lesson ${order}`,
  );
  const visuals = numberedItems(visualsSource);

  const quizSource = requiredMatch(
    section,
    /### Evaluación de comprensión\n\n[\s\S]*?\n\n([\s\S]*?)\n\n### Práctica semanal/,
    `quiz for lesson ${order}`,
  );
  const quiz = [...quizSource.matchAll(
    /\*\*(\d+)\. (.+?)\*\*\n\nA\. (.+?)\nB\. (.+?)\nC\. (.+?)\n\n\*\*Respuesta correcta:\*\* ([ABC])\. \*\*Explicación pastoral:\*\* ([\s\S]*?)(?=\n\n\*\*\d+\.|$)/g,
  )].map((match) => ({
    id: `doctrina-${order}-${match[1]}`,
    prompt: match[2].trim(),
    options: [match[3].trim(), match[4].trim(), match[5].trim()],
    correctIndex: "ABC".indexOf(match[6]),
    explanation: match[7].trim(),
  }));

  const practice = requiredMatch(
    section,
    /### Práctica semanal\n\n([\s\S]*?)\n\n### Preguntas de reflexión/,
    `weekly practice for lesson ${order}`,
  );
  const reflectionSource = requiredMatch(
    section,
    /### Preguntas de reflexión\n\n([\s\S]*?)(?=\n\n---|$)/,
    `reflection questions for lesson ${order}`,
  );
  const reflectionQuestions = numberedItems(reflectionSource);

  if (objectives.length !== 3) throw new Error(`Lesson ${order} must contain 3 learning outcomes.`);
  if (blocks.length !== 6) throw new Error(`Lesson ${order} must contain 6 narration blocks.`);
  if (visuals.length !== 6) throw new Error(`Lesson ${order} must contain 6 visual suggestions.`);
  if (quiz.length !== 5) throw new Error(`Lesson ${order} must contain 5 quiz questions.`);
  if (reflectionQuestions.length !== 2) throw new Error(`Lesson ${order} must contain 2 reflection questions.`);

  return {
    slug: slugify(title),
    order,
    title,
    subtitle,
    summary: objective,
    objectives,
    passageReference,
    readingReference,
    blocks: blocks.map((block, index) => ({ ...block, visual: visuals[index] })),
    quiz,
    practice,
    reflectionQuestions,
  };
});

const output = {
  source: "https://www.ipcwendell.com/doctrina",
  generatedFrom: "docs/production/serie-en-que-creemos-ipc.md",
  lessons,
};

writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Generated ${lessons.length} doctrine lessons at config/doctrine-course.generated.json.`);
