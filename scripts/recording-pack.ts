import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { formationCourses } from "../config/courses";
import { recordingScript } from "../lib/recordingScript";

const pack = mkdtempSync(join(tmpdir(), "ipc-guiones-"));
const guide = [
  "FORMACIÓN IPC  |  GUÍA DE GRABACIÓN",
  "",
  "Antes de grabar, acuerden con IPC qué traducción de la Biblia usarán y quién leerá el pasaje.",
  "La voz debe sonar cercana, como si hablaras con una persona de la iglesia.",
  "Graba en un lugar tranquilo, con el micrófono a unos 15–20 cm. Escucha una prueba antes de seguir.",
  "Deja dos segundos de silencio al principio y al final de cada toma. Evita música, filtros y efectos.",
  "Cada lección tiene seis bloques. Graba aparte la lectura completa, que va después del bloque 2.",
  "Una segunda voz puede hacer la lectura. No leas las indicaciones entre corchetes.",
  "En la primera clase, enfatiza las frases cortas: «Discípulos que hacen discípulos» y",
  "«Generaciones y culturas multiplicando iglesias juntos».",
  "",
  "Entrega: una carpeta por lección. Ejemplo: 01-conoce-ipc / 01-una-iglesia-para-las-naciones.",
  "Incluye los audios originales, por ejemplo B01_Nombre_Toma1.m4a y Lectura_Nombre_Toma1.m4a.",
  "Indica quién grabó cada bloque, la toma elegida y la traducción bíblica utilizada.",
  "Confirma por escrito con IPC el permiso de edición y uso de las grabaciones. No incluye clonación de voz.",
  "El montaje final debe durar entre 5 y 60 minutos, en MP4 horizontal 16:9, preferentemente 1080p, H.264 y AAC.",
  "",
  "ÍNDICE",
];

try {
  for (const [index, course] of formationCourses.entries()) {
    const folder = join(pack, `0${index + 1}-${course.slug}`);
    mkdirSync(folder);
    guide.push("", `${index + 1}. ${course.title}`);
    for (const lesson of course.lessons) {
      const { filename, text } = recordingScript(course, lesson);
      writeFileSync(join(folder, filename), text);
      guide.push(`   ${lesson.order}. ${lesson.title} | ${lesson.passage.reference}`);
    }
  }
  writeFileSync(join(pack, "00-leeme.txt"), guide.join("\n") + "\n");
  const zip = execFileSync("zip", ["-q", "-r", "-", "."], { cwd: pack });
  writeFileSync(resolve("docs/production/Guiones-Formacion-IPC.zip"), zip);
} finally {
  rmSync(pack, { recursive: true });
}
