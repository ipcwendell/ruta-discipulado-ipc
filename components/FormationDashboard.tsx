"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight, BookOpen, ChartNoAxesColumn, Check, ChevronRight, Clock3,
  LayoutGrid, Layers, List, LockKeyhole, Menu, Pause, Play, UserRound, X,
} from "lucide-react";
import { formationCourses, getLessonDurationSeconds, type CourseDefinition } from "@/config/courses";
import { readCourseProgress } from "@/lib/courseProgress";
import { canStart, type Catalog } from "@/lib/formation";
import { formationPath } from "@/lib/formationPath";
import { formationApi } from "@/lib/formationClient";
import { createClientSupabase } from "@/lib/supabase";
import { ScripturePassages } from "./ScripturePassages";

export function SeriesFilm({ course }: { course: CourseDefinition }) {
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const label = playing ? "Pausar video de fondo" : "Reproducir video de fondo";

  useEffect(() => {
    const video = player.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updatePlayback() {
      if (motion.matches) video?.pause();
      else void video?.play().catch(() => setPlaying(false));
    }
    updatePlayback();
    motion.addEventListener("change", updatePlayback);
    return () => motion.removeEventListener("change", updatePlayback);
  }, []);

  return (
    <>
      <video
        ref={player}
        muted
        loop
        playsInline
        preload="metadata"
        poster={failed ? `/formacion/${course.lessons[0].slug}.webp` : course.heroPosterUrl}
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src={course.heroVideoUrl} type="video/mp4" onError={() => setFailed(true)} />
      </video>
      <div className="course-film-controls">
        <a href={course.heroSourceUrl} target="_blank" rel="noreferrer">Pexels</a>
        {!failed && (
          <button
            type="button"
            title={label}
            aria-label={label}
            onClick={() => {
              if (playing) player.current?.pause();
              else void player.current?.play().catch(() => setPlaying(false));
            }}
          >
            {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          </button>
        )}
      </div>
    </>
  );
}

function SeriesProgress({ completed, total }: { completed: number; total: number }) {
  const percent = Math.round(completed / total * 100);
  return (
    <div className="course-progress-summary">
      <span>{completed} de {total} completadas</span>
      <progress aria-label="Progreso de la serie" value={completed} max={total} />
      <strong>{percent}%</strong>
    </div>
  );
}

function seriesUrl(slug: string) {
  return `/formacion?curso=${slug}`;
}

export function FormationDashboard({ accountsEnabled, localPreview }: { accountsEnabled: boolean; localPreview: boolean }) {
  const searchParams = useSearchParams();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [previewDone, setPreviewDone] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [menuOpen, setMenuOpen] = useState(false);
  const progressDialog = useRef<HTMLDialogElement>(null);
  const readingDialog = useRef<HTMLDialogElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (localPreview) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreviewDone(readCourseProgress().completedLessons);
      return;
    }
    if (!accountsEnabled) return;
    let request = 0;
    let identity: string | null | undefined;
    let refreshTimer: number | undefined;
    function refresh() {
      const current = ++request;
      setCatalog(null);
      setFailed(false);
      formationApi<Catalog>("progreso").then(data => {
        if (current === request) setCatalog(data);
      }).catch(() => { if (current === request) setFailed(true); });
    }
    refresh();
    const { data } = createClientSupabase().auth.onAuthStateChange((event, session) => {
      if (!["INITIAL_SESSION", "SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      const next = session?.user.id ?? null;
      if (event === "USER_UPDATED" || (event !== "INITIAL_SESSION" && next !== identity)) {
        // A confirmation link may have opened in another tab. Read the session after the auth callback.
        request++;
        setCatalog(null);
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(refresh, 0);
      }
      identity = next;
    });
    window.addEventListener("pageshow", refresh);
    return () => {
      request++;
      window.clearTimeout(refreshTimer);
      data.subscription.unsubscribe();
      window.removeEventListener("pageshow", refresh);
    };
  }, [accountsEnabled, localPreview]);

  const selected = searchParams.get("curso");
  const { courses, course, completed, completedLesson, nextLesson, publication, available, resume, totalCompleted, welcome } =
    formationPath(catalog, selected, localPreview ? previewDone : undefined);
  const { lessons } = course;
  const accountUrl = catalog?.email ? `/formacion/cuenta?curso=${course.slug}` : "/formacion/cuenta";
  const lessonUrl = (slug: string) => localPreview || catalog?.email ? `/formacion/${course.slug}/${slug}` : accountUrl;
  const current = nextLesson ?? lessons[0];
  const returnToPath = catalog?.needsDiagnosis || (!!catalog?.email && !!nextLesson &&
    !canStart(catalog.progress, course.slug, nextLesson.slug));
  const hasGuide = !returnToPath && welcome?.action === "reading";
  function openGuide() {
    readingDialog.current?.showModal();
    readingDialog.current?.scrollTo(0, 0);
  }
  const totalLessons = courses.reduce((sum, item) => sum + item.course.lessons.length, 0);
  const [lead, accent] = course.heroTitle.split(". ");
  const minutes = (lesson: typeof lessons[number]) => Math.ceil((publication(lesson.slug)?.duration_seconds ?? getLessonDurationSeconds(lesson)) / 60);
  const duration = lessons.reduce((sum, lesson) => sum + minutes(lesson), 0);

  return (
    <main className="formation-shell">
      <section className="course-hero" aria-labelledby="series-title">
        <SeriesFilm course={course} key={`video-${course.slug}`} />
        <header className="formation-header" data-open={menuOpen} onKeyDown={(event) => {
          if (menuOpen && event.key === "Escape") {
            setMenuOpen(false);
            menuToggle.current?.focus();
          }
        }} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
        }}>
          <div className="formation-width">
            <Link href={catalog?.email ? "/mi-ruta" : "/"} className="formation-logo" aria-label="Inicio de la Ruta de Discipulado IPC">
              <Image src="/formacion/ipc.webp" alt="Iglesia Providencia de Cristo" width={600} height={159} unoptimized />
            </Link>
            <button
              type="button"
              ref={menuToggle}
              className="series-toggle"
              aria-controls="series-menu"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Cerrar menú" : "Ver series"}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
            <nav id="series-menu" className="course-switcher" aria-label="Series de formación">
              {formationCourses.map((item) => (
                <Link
                  key={item.slug}
                  href={seriesUrl(item.slug)}
                  aria-current={item.slug === course.slug ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  scroll={false}
                >
                  {item.title}
                </Link>
              ))}
            </nav>
            <div className="formation-account-tools">
            <button className="my-progress" type="button" onClick={() => {
              setMenuOpen(false);
              progressDialog.current?.showModal();
            }}>
              <ChartNoAxesColumn size={18} strokeWidth={3} /> Mi progreso
            </button>
            <Link className="formation-account-link" href={accountUrl} title={catalog?.email ? "Mi cuenta" : "Entrar o crear cuenta"}
              aria-label={catalog?.email ? "Mi cuenta" : "Entrar o crear cuenta"}>
              <UserRound size={18} /><span>{catalog?.email ? "Mi cuenta" : "Entrar"}</span>
            </Link>
            </div>
          </div>
        </header>
        <div className="course-hero-copy formation-width" key={course.slug}>
          <p className="course-kicker">{course.eyebrow}</p>
          <h1 id="series-title">{lead}. <em>{accent}</em></h1>
          <p className="course-description">{course.description}</p>
          <div className="course-hero-actions">
            {returnToPath ? <Link className="course-start" href="/mi-ruta">
              {catalog?.needsDiagnosis ? "Descubrir dónde estoy" : "Continuar mi ruta"} <ArrowRight size={18} />
            </Link> : welcome?.action === "lesson" || hasGuide ? null : available(current.slug) ? <Link className="course-start" href={lessonUrl(current.slug)}>
              <Play size={17} fill="currentColor" />
              {!nextLesson ? "Repasar serie" : completed ? "Continuar serie" : "Comenzar serie"}
            </Link> : failed ?
              <button className="course-start" onClick={() => window.location.reload()}>Reintentar conexión</button>
              : catalog && !catalog.email ?
                <Link className="course-start" href={accountUrl}><UserRound size={17} /> Entrar o crear cuenta</Link>
              : accountsEnabled && !catalog ? <span role="status">Cargando…</span> : null}
            <div className="course-duration">
              <Layers size={17} /> {lessons.length} lecciones
              {lessons.every(item => available(item.slug)) && <><Clock3 size={16} /> {duration} min</>}
            </div>
          </div>
        </div>
      </section>

      <section className="formation-overview formation-width" aria-labelledby="lessons-heading">
        {!returnToPath && welcome && <div className="formation-welcome">
          <div>
            <h2>{welcome.heading}</h2>
            <p>{welcome.message}</p>
          </div>
          {welcome.action === "reading" ? (
            <button type="button" className="course-start" onClick={openGuide}>
              <BookOpen size={18} /> {welcome.label}
            </button>
          ) : welcome.action === "progress" ? (
              <Link href="/mi-ruta" className="course-start">Mi próximo paso <ArrowRight size={18} /></Link>
          ) : (
            <Link className="course-start" href={welcome.action === "series" ? seriesUrl(welcome.slug) : lessonUrl(welcome.slug)}>
              {welcome.label} <ArrowRight size={18} />
            </Link>
          )}
        </div>}
        <div className="formation-intro">
          <h2 id="lessons-heading">Lecciones de la serie</h2>
          <SeriesProgress completed={completed} total={lessons.length} />
          <div role="group" aria-label="Vista de lecciones" className="lesson-view">
            <button aria-label="Vista de galería" title="Vista de galería" aria-pressed={view === "grid"} onClick={() => setView("grid")}><LayoutGrid size={18} /></button>
            <button aria-label="Vista de lista" title="Vista de lista" aria-pressed={view === "list"} onClick={() => setView("list")}><List size={20} /></button>
          </div>
        </div>
        <div className="lesson-path" data-view={view}>
          {lessons.map((lesson, index) => {
            const done = completedLesson(course.slug, lesson.slug);
            const pending = !available(lesson.slug);
            const unlocked = !pending && !catalog?.needsDiagnosis && (done || (!returnToPath && lesson === nextLesson));
            const reading = hasGuide && lesson === nextLesson;
            const state = done ? "complete" : reading ? "reading" : unlocked ? "available" : "locked";
            const status = failed ? "Sin conexión" : done ? "Completada" : reading ? "Lectura" : unlocked && resume ? "En curso" : "";
            const lockedLabel = catalog?.needsDiagnosis ? "Completa tu diagnóstico" : !catalog?.email && !localPreview
              ? "Entra para ver tu ruta" : "Completa la lección anterior";
            return (
              <article className="lesson-card" data-state={state} key={lesson.slug}>
                <div className="lesson-cover">
                  <Image
                    alt=""
                    src={`/formacion/${lesson.slug}.webp`}
                    width={390}
                    height={242}
                    loading={index === 0 ? "eager" : "lazy"}
                    unoptimized
                  />
                  <span className="lesson-status" title={reading ? "Ver guía de lectura" : done ? "Completada" : unlocked ? undefined : lockedLabel}>
                    {reading ? <BookOpen size={18} /> : done ? <Check size={17} strokeWidth={3} /> : unlocked ? <Play size={18} fill="currentColor" /> : <LockKeyhole size={15} />}
                  </span>
                  {!pending && <span className="lesson-duration">{minutes(lesson)} min</span>}
                </div>
                <div className="lesson-details">
                  <p>Lección {String(lesson.order).padStart(2, "0")}{status && ` · ${status}`}</p>
                  <h3>
                    {reading ? (
                      <button type="button" onClick={openGuide} aria-haspopup="dialog">
                        <span className="sr-only">Ver guía de lectura: </span>{lesson.title}
                      </button>
                    ) : unlocked ? (
                      <Link href={lessonUrl(lesson.slug)}>{lesson.title}</Link>
                    ) : (
                      <>{lesson.title}{!done && <span className="sr-only">. {lockedLabel}.</span>}</>
                    )}
                  </h3>
                  {view === "list" && <p className="lesson-description">{lesson.summary}</p>}
                  <div className="lesson-meta"><BookOpen size={16} /> {lesson.passage.reference}</div>
                </div>
                {view === "list" && (unlocked || reading) && <ArrowRight className="lesson-arrow" size={20} />}
              </article>
            );
          })}
        </div>
      </section>

      {hasGuide && <dialog className="series-report reading-guide" ref={readingDialog} aria-labelledby="guide-title"
        onClick={(event) => { if (event.target === event.currentTarget) readingDialog.current?.close(); }}>
        <div>
          <header>
            <div>
              <span className="guide-label"><BookOpen size={16} aria-hidden="true" />Guía de lectura</span>
              <h2 id="guide-title">{current.title}</h2>
            </div>
            <button type="button" aria-label="Cerrar" title="Cerrar" onClick={() => readingDialog.current?.close()}><X size={21} /></button>
          </header>
          <ScripturePassages passage={current.passage} />
        </div>
      </dialog>}
      <dialog className="series-report" ref={progressDialog} aria-labelledby="report-title"
        onClick={(event) => { if (event.target === event.currentTarget) progressDialog.current?.close(); }}>
        <div>
          <header>
            <h2 id="report-title">Mi progreso</h2>
            <button type="button" aria-label="Cerrar" title="Cerrar" onClick={() => progressDialog.current?.close()}><X size={21} /></button>
          </header>
          {catalog?.email && <div className="report-overall">
            <strong>Progreso total</strong>
            <SeriesProgress completed={totalCompleted} total={totalLessons} />
            <Link className="report-signin" href="/mi-ruta">Ver mi ruta completa <ArrowRight size={16} /></Link>
          </div>}
          {catalog && !catalog.email && <Link className="report-signin" href={accountUrl}>
            <UserRound size={17} /> Entrar para ver mi progreso
          </Link>}
          {failed && <p role="alert">No pudimos consultar tu progreso.</p>}
          {(!accountsEnabled || catalog?.email) && courses.map(({ course: item, completed: count }) => (
            <Link key={item.slug} href={seriesUrl(item.slug)} onClick={() => progressDialog.current?.close()}>
              <h3>{item.title}<ChevronRight size={19} /></h3>
              <p>{item.overviewTitle}</p>
              <SeriesProgress completed={count} total={item.lessons.length} />
            </Link>
          ))}
        </div>
      </dialog>
    </main>
  );
}
