"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronRight, HeartHandshake, LockKeyhole, UserRound } from "lucide-react";
import { formationCourses } from "@/config/courses";
import { stages } from "@/config/discipleship";
import { AccessError, formationApi } from "@/lib/formationClient";
import { createClientSupabase } from "@/lib/supabase";
import { journeyStatus, readDemo, saveDemo, syllabus, type Journey } from "@/lib/journey";
import { findRow } from "@/lib/formation";
import { JourneyHome, JourneyLogo } from "./JourneyHome";
import { DemoAccess, DemoProfile, DemoTools } from "./JourneyPreview";
import { JourneySurvey } from "./JourneySurvey";
import { LessonExperience } from "./LessonExperience";
import { ScripturePassages } from "./ScripturePassages";
import { SeriesFilm } from "./FormationDashboard";

export function JourneyView({ path, demo = false }: { path: string; demo?: boolean }) {
  return <>
    {demo && <DemoTools />}
    {demo && path === "/" ? <JourneyHome demo /> : demo && path === "/acceso"
      ? <DemoAccess /> : <Member path={path} demo={demo} />}
  </>;
}

function Member({ path, demo }: { path: string; demo: boolean }) {
  const [data, setData] = useState<Journey>();
  const [error, setError] = useState("");
  const prefix = demo ? "/prueba" : "";
  useEffect(() => {
    let active = true;
    let identity: string | undefined;
    const login = () => window.location.replace(demo ? "/prueba/acceso" : "/formacion/cuenta");
    async function refresh() {
      try {
        const journey = demo ? readDemo() : await formationApi<Journey>("ruta");
        if (!active) return;
        if (!journey) return login();
        identity = journey.userId;
        setData(journey);
      } catch (err) {
        if (!active) return;
        if (err instanceof AccessError && err.status === 401) return login();
        if (err instanceof AccessError && err.status === 409) return window.location.replace("/formacion");
        setError(err instanceof AccessError ? err.message : "No pudimos recuperar tu ruta.");
      }
    }
    void refresh();
    const subscription = !demo && createClientSupabase().auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") login();
      if (identity && session && identity !== session.user.id) window.location.reload();
    });
    const restore = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload(); };
    window.addEventListener("pageshow", restore);
    return () => {
      active = false;
      if (subscription) subscription.data.subscription.unsubscribe();
      window.removeEventListener("pageshow", restore);
    };
  }, [demo, path]);
  if (!data || error) return <main className="formation-shell participant-account">
    <div className="account-body">
      <p role="status">{error || "Preparando tu camino…"}</p>
      {error && <><button className="primary-button" onClick={() => window.location.reload()}>Reintentar</button>
        <Link href={demo ? "/prueba" : "/formacion"}>{demo ? "Inicio" : "Ir a Formación"}</Link></>}
    </div>
  </main>;
  const status = journeyStatus(data);
  const { next, action, invitation, finished, done, percent } = status;
  const { diagnosis, gifts } = data;
  const name = data.displayName ? ", " + data.displayName : "";
  const route = prefix + "/mi-ruta";
  const nav = <header className="journey-nav"><div className="formation-width path-nav">
    <JourneyLogo href={route} />
    <nav>
      {path !== "/mi-ruta" && <Link href={route}>Mi ruta</Link>}
      <Link href={prefix + "/formacion/cuenta"}><UserRound size={17} /> Mi cuenta</Link>
    </nav>
  </div></header>;
  if (demo && path === "/formacion/cuenta") return <DemoProfile />;
  if (demo && path.startsWith("/formacion/") && diagnosis) {
    const entry = syllabus.find(item => path === `/formacion/${item.course_slug}/${item.lesson_slug}`);
    if (entry && (entry === next || finished.includes(entry))) return <LessonExperience
      course={entry.course} lesson={entry.lesson} playback={null} demo
      previewSaved={findRow(data.progress, entry.course_slug, entry.lesson_slug)} />;
  }

  const layout = (body: React.ReactNode) => <main className="formation-shell journey">{nav}{body}</main>;
  if (!diagnosis || (path === "/dones" && !next && !gifts)) {
    return layout(<JourneySurvey data={data} gifts={!!diagnosis} demo={demo} />);
  }
  const primary = <Link className="course-start" href={prefix + action.href}>{action.label} <ArrowRight size={18} /></Link>;
  if (path === "/mi-ruta/resultado" || path === "/diagnostico") {
    return layout(<section className="path-content">
      <p className="eyebrow">Tu punto de partida{name}</p>
      <h1>Tu etapa actual: <em>{diagnosis.currentStage}</em></h1>
      <p className="route-intro">{diagnosis.description}</p>
      <ol className="stage-track">
        {stages.map(stage => <li key={stage.key} aria-current={diagnosis.currentStage === stage.key ? "step" : undefined}>
          {stage.key}</li>)}
      </ol>
      <div className="route-next">
        <h2>{invitation ? "Tu camino apenas comienza" : "Tu próximo paso"}</h2>
        {invitation && <p>{invitation}</p>}
        {next && <div className="path-lesson route-featured">
          <Image alt="" width={132} height={74} src={`/formacion/${next.lesson.slug}.webp`} unoptimized />
          <div>
            <span className="eyebrow">{next.course.title} · Lección {String(next.lesson.order).padStart(2, "0")}</span>
            <strong>{next.lesson.title}</strong>
            <small><BookOpen size={15} aria-hidden="true" /> {next.lesson.passage.reference}</small>
          </div>
        </div>}
        {primary}
        <p className="route-practice"><strong>Para esta semana:</strong> {diagnosis.nextStep}</p>
      </div>
      <details className="route-details"><summary>Ver mi diagnóstico completo</summary>
        <h3>{diagnosis.role}</h3>
        {stages.map(stage => <div key={stage.key} className="route-score"><span>{stage.key}</span>
          <progress max={100} value={diagnosis.stageScores[stage.key].percentage} />
          <strong>{diagnosis.stageScores[stage.key].percentage}%</strong></div>)}
        <h3>Fortalezas</h3>{diagnosis.strengths.map(text => <p key={text}>{text}</p>)}
        <h3>Áreas para crecer</h3>{diagnosis.growthAreas.map(text => <p key={text}>{text}</p>)}
      </details>
    </section>);
  }
  if (path === "/mi-ruta/lectura" && next) {
    return layout(<section className="path-content path-reading">
      <span className="guide-label"><BookOpen size={16} /> {next.course.title} · Guía de lectura</span>
      <h1>{next.lesson.title}</h1><ScripturePassages passage={next.lesson.passage} />
      {status.ready && primary}
      <Link className="route-link" href={route}><ArrowLeft size={16} /> Volver a mi ruta</Link>
    </section>);
  }
  if (!next && gifts && (path === "/mi-ruta/mision" || path === "/dones")) {
    return layout(<Mission data={data} demo={demo} />);
  }

  return layout(<>
    <section className="course-hero path-welcome">
      <SeriesFilm course={next?.course ?? formationCourses.at(-1)!} />
      <div className="course-hero-copy formation-width">
        <p className="course-kicker">{invitation && next ? `${next.course.title} · ${next.lesson.title}` : "Mi ruta de discipulado"}</p>
        <h1>{next ? `¡Qué bueno verte${name}!` : `¡Lo lograste${name}!`}</h1>
        <p className="course-description">{next ? invitation || (status.ready ? `${next.course.title} · ${next.lesson.title}`
          : `Para continuar con «${next.lesson.title}», lee ${next.lesson.passage.reference}.`)
          : `Completaste las ${syllabus.length} lecciones. ${gifts ? "Ahora, da un paso de servicio junto a tu iglesia." : "Descubre cómo Dios te ha equipado para servir."}`}</p>
        {primary}
      </div>
    </section>
    <section className="formation-width path-dashboard">
      <div className="route-metrics">
        <div><h2>Mi formación</h2><span>{done} de {syllabus.length} lecciones</span><strong>{percent}%</strong>
          <progress aria-label="Progreso de formación" max={syllabus.length} value={done} /></div>
        <Link href={route + "/resultado"}><h2>Mi discipulado</h2><span>{diagnosis.currentStage} · {diagnosis.role}</span><ChevronRight /></Link>
      </div>
      <h2>Mis series</h2>
      {formationCourses.map(course => {
        const count = finished.filter(item => item.course === course).length;
        return <details className="route-details" key={course.slug} open={next?.course === course}>
          <summary>{course.title} <span>{count} / {course.lessons.length}</span></summary>
          {syllabus.filter(item => item.course === course).map(item => {
            const complete = finished.includes(item);
            const published = !!findRow(data.publications, course.slug, item.lesson.slug);
            const href = item === next ? action.href : complete && published ? `/formacion/${course.slug}/${item.lesson.slug}` : "";
            const content = <><Image width={96} height={54} src={`/formacion/${item.lesson.slug}.webp`} unoptimized alt="" />
              <div><strong>{item.lesson.title}</strong><small>{complete ? "Completada" : item === next ? action.label : item.lesson.passage.reference}</small></div>
              {complete ? <Check color="var(--done)" /> : href ? <ArrowRight /> : <LockKeyhole size={17} aria-label="Pendiente" />}</>;
            return href ? <Link className="path-lesson" href={prefix + href} key={item.lesson.slug}>{content}</Link>
              : <div className="path-lesson" key={item.lesson.slug}>{content}</div>;
          })}
          {!demo && <Link className="route-link" href={"/formacion?curso=" + course.slug}>Ver serie <ArrowRight size={16} /></Link>}
        </details>;
      })}
      {next && <p className="path-later"><LockKeyhole size={16} /> Dones y servicio · Al terminar las tres series</p>}
      {!next && <Link className="route-link" href={prefix + action.href}>{gifts ? "Mis dones y mi próximo paso" : action.label} <ArrowRight size={16} /></Link>}
    </section>
  </>);
}

function Mission({ data, demo }: { data: Journey; demo: boolean }) {
  const [requested, setRequested] = useState(data.requested);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const gifts = data.gifts!;
  const primary = gifts.topGifts[0];
  async function requestContact() {
    setBusy(true);
    setFailed(false);
    try {
      if (demo) saveDemo({ ...data, requested: true });
      else await formationApi("ruta", { action: "contact" }, data.userId);
      setRequested(true);
    } catch { setFailed(true); } finally { setBusy(false); }
  }
  return <section className="path-content">
    <p className="eyebrow">De la formación a la misión · {syllabus.length} de {syllabus.length}</p>
    <h1>Este es apenas <em>el comienzo.</em></h1>
    <p className="route-intro">Tu punto de partida: <strong>{data.diagnosis!.currentStage}</strong>. {data.diagnosis!.nextStep}</p>
    <h2>Tus dones principales</h2>
    <p>{gifts.pastoralNote}</p>
    <ol className="path-gifts">{gifts.topGifts.map(gift => <li key={gift.gift}>
      <h3>{gift.name}</h3><p>{gift.summary}</p>
    </li>)}</ol>
    <details className="route-details"><summary>Ver todos mis resultados</summary>
      {Object.values(gifts.scores).map(gift => <div className="route-score" key={gift.gift}>
        <span>{gift.name}</span><progress max={100} value={gift.percentage} /><strong>{gift.percentage}%</strong></div>)}
    </details>
    <div className="route-next">
      <h2>¿Dónde podrías servir?</h2>
      <p>{primary.ministryFit.join(" · ")}</p><p>{primary.nextStep}</p>
      {requested ? <p role="status" className="path-success"><CheckCircle2 size={20} />
        {demo ? "Solicitud simulada. No se contactó a nadie." : "Tu solicitud quedó registrada para el equipo pastoral."}</p> : <>
        <button className="course-start" disabled={busy} onClick={requestContact}><HeartHandshake size={19} />
          {busy ? "Enviando…" : "Quiero conversar con un líder"}</button>
        {failed && <p role="alert">No pudimos registrar tu solicitud. Inténtalo de nuevo.</p>}
      </>}
    </div>
  </section>;
}
