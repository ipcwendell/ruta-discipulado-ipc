import type { CourseDefinition, CourseLesson } from "@/config/courses";

export function recordingScript(course: CourseDefinition, lesson: CourseLesson) {
  const number = String(lesson.order).padStart(2, "0");
  const lines = [
    "FORMACIÓN IPC  |  " + course.title,
    "Lección " + number + "  ·  " + lesson.title,
    "Lectura: " + lesson.passage.reference,
    "",
    "[Dirección: graba cada bloque por separado con tono cercano. Deja dos segundos de silencio al inicio y al final. No leas los encabezados ni las indicaciones entre corchetes.]",
  ];
  for (const [index, scene] of lesson.scenes.entries()) {
    lines.push("", "BLOQUE " + (index + 1) + "  ·  " + scene.title, "", scene.narration);
    if (index === 1) {
      lines.push("", "LECTURA BÍBLICA EN VIDEO", "",
        "[Lee en voz alta el pasaje completo en la traducción aprobada por IPC: " + lesson.passage.reference + ".]");
    }
  }
  return {
    filename: `${course.slug}-${number}-${lesson.slug}.txt`,
    text: lines.join("\n") + "\n",
  };
}
