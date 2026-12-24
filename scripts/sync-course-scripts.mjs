import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const coursePath = join(root, "config", "courses.ts");
const scriptsDirectory = join(root, "docs", "production", "scripts");

function readSpokenBlocks(path) {
  const lines = readFileSync(path, "utf8").split("\n");
  const blocks = [];
  let current = null;

  for (const line of lines) {
    if (line.startsWith("## Bloque ")) {
      if (current) blocks.push(current.join(" ").replace(/\s+/g, " ").trim());
      current = [];
      continue;
    }

    if (line.startsWith("## ") && current) {
      blocks.push(current.join(" ").replace(/\s+/g, " ").trim());
      current = null;
      continue;
    }

    if (current && line.trim() && !line.startsWith(">")) current.push(line.trim());
  }

  if (current) blocks.push(current.join(" ").replace(/\s+/g, " ").trim());
  return blocks;
}

let courseSource = readFileSync(coursePath, "utf8");
const scriptFiles = readdirSync(scriptsDirectory)
  .filter((file) => /^\d{2}-.*\.md$/.test(file))
  .sort();

for (const file of scriptFiles) {
  const slug = file.replace(/^\d{2}-/, "").replace(/\.md$/, "");
  const blocks = readSpokenBlocks(join(scriptsDirectory, file));
  if (blocks.length !== 6) throw new Error(`${file} must contain exactly six spoken blocks.`);

  const lessonStart = courseSource.indexOf(`slug: "${slug}"`);
  if (lessonStart === -1) throw new Error(`Could not find lesson ${slug} in config/courses.ts.`);

  const nextLesson = courseSource.indexOf("\n  {\n    slug:", lessonStart + 1);
  const lessonEnd = nextLesson === -1 ? courseSource.indexOf("\n];", lessonStart) : nextLesson;
  const section = courseSource.slice(lessonStart, lessonEnd);
  let blockIndex = 0;

  const updatedSection = section.replace(
    /scene\(("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*"),/g,
    (_match, eyebrow, title) => {
      const narration = blocks[blockIndex];
      blockIndex += 1;
      return `scene(${eyebrow}, ${title}, ${JSON.stringify(narration)},`;
    },
  );

  if (blockIndex !== 6) throw new Error(`Expected six scene calls for ${slug}, found ${blockIndex}.`);
  courseSource = `${courseSource.slice(0, lessonStart)}${updatedSection}${courseSource.slice(lessonEnd)}`;
}

writeFileSync(coursePath, courseSource);
console.log(`Synced ${scriptFiles.length} recording scripts to config/courses.ts.`);
