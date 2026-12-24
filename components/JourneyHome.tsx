"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Compass, HandHeart, HeartHandshake, UserRound } from "lucide-react";
import { conoceIpcCourse } from "@/config/courses";
import { createClientSupabase } from "@/lib/supabase";
import { readDemo } from "@/lib/journey";
import { SeriesFilm } from "./FormationDashboard";

const steps = [
  [Compass, "Conocerte", "Descubre dónde estás en tu camino de fe."],
  [BookOpen, "Crecer", "Conoce a Jesús y nuestra misión en tres series."],
  [HandHeart, "Servir", "Explora los dones que Dios te ha dado."],
  [HeartHandshake, "Caminar juntos", "Da el próximo paso con alguien de IPC."],
] as const;

export function JourneyLogo({ href }: { href: string }) {
  return <Link className="formation-logo" href={href} aria-label="Iglesia Providencia de Cristo · Inicio">
    <Image src="/formacion/ipc.webp" alt="Iglesia Providencia de Cristo" width={600} height={159} unoptimized priority />
  </Link>;
}

export function JourneyHome({ enabled = false, demo = false }: { enabled?: boolean; demo?: boolean }) {
  const [member, setMember] = useState(false);
  useEffect(() => {
    if (demo) {
      if (readDemo()) window.location.replace("/prueba/mi-ruta");
      return;
    }
    if (!enabled || /[?#&](code|error)=/.test(location.href)) return;
    const { data } = createClientSupabase().auth.onAuthStateChange((event, session) => {
      setMember(!!session);
      if (session && event === "INITIAL_SESSION") window.location.replace("/mi-ruta");
    });
    return () => data.subscription.unsubscribe();
  }, [enabled, demo]);

  const target = demo ? "/prueba/acceso" : enabled ? (member ? "/mi-ruta" : "/formacion/cuenta") : "/diagnostico";
  return <main className="formation-shell journey-home">
    <section className="course-hero">
      <SeriesFilm course={conoceIpcCourse} />
      <header className="path-nav formation-width">
        <JourneyLogo href={demo ? "/prueba" : "/"} />
        <Link href={enabled || demo ? target : "/formacion"} className="path-signin"><UserRound size={17} /> Continuar mi camino</Link>
      </header>
      <div className="course-hero-copy formation-width">
        <p className="course-kicker">Ruta de Discipulado IPC</p>
        <h1>Tu camino <em>comienza aquí.</em></h1>
        <p className="course-description">Queremos acompañarte a conocer a Jesús, crecer en tu fe y participar en su misión.</p>
        <Link className="course-start" href={target}>Comenzar mi camino <ArrowRight size={19} /></Link>
      </div>
    </section>
    <ol className="path-map formation-width" aria-label="Pasos de la ruta">
      {steps.map(([Icon, name, summary]) => <li key={name}>
        <span><Icon size={24} strokeWidth={1.8} /></span><h2>{name}</h2><p>{summary}</p>
      </li>)}
    </ol>
  </main>;
}
