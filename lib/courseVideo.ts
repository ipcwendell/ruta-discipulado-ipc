import "server-only";

import { existsSync } from "node:fs";
import path from "node:path";

const videoRoot = path.join(process.cwd(), "public", "videos", "formacion");

function isSafeSegment(value: string) {
  return /^[a-z0-9-]+$/.test(value);
}

export function resolveCourseVideo(courseSlug: string, lessonSlug: string) {
  if (!isSafeSegment(courseSlug) || !isSafeSegment(lessonSlug)) return null;

  const relativePath = `/videos/formacion/${courseSlug}/${lessonSlug}.mp4`;
  const filePath = path.join(videoRoot, courseSlug, `${lessonSlug}.mp4`);
  return existsSync(filePath) ? relativePath : null;
}
