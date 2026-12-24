"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CourseDefinition, CourseLesson } from "@/config/courses";
import type { Playback } from "@/lib/formation";
import { AccessError, formationApi } from "@/lib/formationClient";
import { createClientSupabase } from "@/lib/supabase";
import { LessonExperience } from "./LessonExperience";

export function LessonAccess({ course, lesson, localPreview, productionVideoUrl }: {
  course: CourseDefinition; lesson: CourseLesson; localPreview: boolean; productionVideoUrl: string | null;
}) {
  const [playback, setPlayback] = useState<Playback | null>(null);
  const [error, setError] = useState<AccessError | null>(null);
  useEffect(() => {
    if (localPreview) return;
    let active = true;
    formationApi<Playback>("reproducir", { course: course.slug, lesson: lesson.slug })
      .then(value => { if (active) setPlayback(value); })
      .catch(err => {
        if (active) setError(err instanceof AccessError ? err : new AccessError(503, "No pudimos abrir la lección."));
      });
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return () => { active = false; };
    }
    const { data } = createClientSupabase().auth.onAuthStateChange(event => {
      if (event === "SIGNED_OUT") window.location.replace("/formacion");
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [course.slug, lesson.slug, localPreview]);
  if (localPreview || playback) {
    return <LessonExperience course={course} lesson={lesson} playback={playback} productionVideoUrl={productionVideoUrl} />;
  }
  return (
    <main className="formation-shell participant-account">
      <div className="account-body">
        <Link href={`/formacion?curso=${course.slug}`}>Volver a la serie</Link>
        <h1>{lesson.title}</h1>
        <p role="status">{error?.message ?? "Abriendo lección…"}</p>
        {error?.status === 401 && <Link className="primary-button" href="/formacion/cuenta">Entrar</Link>}
        {error && [403, 404].includes(error.status) && <Link className="primary-button" href="/mi-ruta">Ver mi próximo paso</Link>}
        {error && error.status >= 500 && <button className="primary-button" onClick={() => window.location.reload()}>Reintentar</button>}
      </div>
    </main>
  );
}
