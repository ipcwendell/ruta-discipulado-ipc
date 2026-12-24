"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Clock3,
  Pause,
  Play,
  RefreshCcw,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CourseDefinition, CourseLesson } from "@/config/courses";
import { getLessonDurationSeconds, getLessonVideoScenes } from "@/config/courses";
import { evaluateLessonQuiz, type LessonAnswerMap } from "@/lib/courseScoring";
import { completeLesson, isLessonComplete, readCourseProgress } from "@/lib/courseProgress";
import { conversationLimit, lessonResponses, requestsConversation, type Checkpoint, type LessonResponse, type Playback } from "@/lib/formation";
import { journeyStatus, readDemo, saveDemoLesson, type Journey } from "@/lib/journey";
import { formationApi } from "@/lib/formationClient";
import { StreamPlayer } from "./StreamPlayer";
import { ScripturePassages } from "./ScripturePassages";

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function narrationChunk(text: string, parts: number, activePart: number) {
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((item) => item.trim()) ?? [text];
  const chunks = Array.from({ length: parts }, () => "");

  sentences.forEach((sentence, index) => {
    const chunkIndex = Math.min(Math.floor((index * parts) / sentences.length), parts - 1);
    chunks[chunkIndex] = `${chunks[chunkIndex]} ${sentence}`.trim();
  });

  return chunks[activePart] || sentences[Math.min(activePart, sentences.length - 1)] || text;
}

export function LessonExperience({
  course,
  lesson,
  productionVideoUrl,
  playback,
  demo = false,
  previewSaved,
}: {
  course: CourseDefinition;
  lesson: CourseLesson;
  productionVideoUrl?: string | null;
  playback: Playback | null;
  demo?: boolean;
  previewSaved?: Checkpoint;
}) {
  const lessonScenes = useMemo(() => getLessonVideoScenes(lesson), [lesson]);
  const stockDurationSeconds = getLessonDurationSeconds(lesson);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [elapsed, setElapsed] = useState(previewSaved?.position_seconds ?? 0);
  const [productionDuration, setProductionDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [narration, setNarration] = useState(true);
  const saved = playback?.saved ?? previewSaved;
  const [videoComplete, setVideoComplete] = useState(saved?.watched ?? false);
  const [readingConfirmed, setReadingConfirmed] = useState(saved?.reading_confirmed ?? false);
  const [agreement, setAgreement] = useState<LessonResponse | "">("");
  const [comment, setComment] = useState("");
  const [requested, setRequested] = useState(!!saved?.wants_help);
  const [answers, setAnswers] = useState<LessonAnswerMap>({});
  const [quizMessage, setQuizMessage] = useState("");
  const [quizResult, setQuizResult] = useState<ReturnType<typeof evaluateLessonQuiz> | null>(null);
  const [passed, setPassed] = useState(saved?.quiz_score === 10);
  const [saving, setSaving] = useState(false);
  const [syncFailed, setSyncFailed] = useState(false);
  const readingRef = useRef<HTMLElement>(null);
  const quizRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!saved?.watched || saved.quiz_score === 10) return;
    const section = saved.reading_confirmed ? quizRef : readingRef;
    section.current?.focus({ preventScroll: true });
    section.current?.scrollIntoView({ block: "start" });
  }, [saved]);
  const position = useRef(playback?.saved?.position_seconds ?? 0);
  const latestSave = useRef(0);
  const totalSeconds = productionVideoUrl && productionDuration
    ? productionDuration
    : stockDurationSeconds;

  const sceneIndex = useMemo(() => {
    const index = lessonScenes.findIndex((_, itemIndex) => (
      elapsed < lessonScenes
        .slice(0, itemIndex + 1)
        .reduce((total, item) => total + item.seconds, 0)
    ));
    return index === -1 ? lessonScenes.length - 1 : index;
  }, [elapsed, lessonScenes]);
  const currentScene = lessonScenes[sceneIndex];
  const sceneStartSeconds = lessonScenes
    .slice(0, sceneIndex)
    .reduce((total, item) => total + item.seconds, 0);
  const sceneElapsed = Math.max(0, elapsed - sceneStartSeconds);
  const currentShots = currentScene.shots?.length
    ? currentScene.shots
    : [{ videoUrl: currentScene.videoUrl, sourceUrl: currentScene.sourceUrl }];
  const shotSeconds = currentScene.seconds / currentShots.length;
  const shotIndex = Math.min(Math.floor(sceneElapsed / shotSeconds), currentShots.length - 1);
  const currentShot = currentShots[shotIndex];
  const currentCaption = narrationChunk(currentScene.narration, currentShots.length, shotIndex);
  const currentIndex = course.lessons.findIndex((item) => item.slug === lesson.slug);
  const nextLesson = playback && !playback.nextAvailable ? null : course.lessons[currentIndex + 1];
  const seriesEnd = currentIndex === course.lessons.length - 1;
  const prefix = demo ? "/prueba" : "";
  const home = demo || playback ? prefix + "/mi-ruta" : `/formacion?curso=${course.slug}`;
  const [transition, setTransition] = useState<{ label: string; href: string }>();
  useEffect(() => {
    if (!passed || !seriesEnd || (!demo && !playback)) return;
    let active = true;
    async function resolveNext() {
      const journey = demo ? readDemo() : await formationApi<Journey>("ruta", undefined, playback?.userId);
      if (!active || !journey) return;
      const { action, next, ready } = journeyStatus(journey);
      setTransition({ href: prefix + action.href, label: next && ready && journey.diagnosis
        ? "Continuar con " + next.course.title : action.label });
    }
    void resolveNext().catch(() => { /* Keep the route link available offline. */ });
    return () => { active = false; };
  }, [demo, playback, passed, prefix, seriesEnd]);
  useEffect(() => {
    if (!demo || passed) return;
    saveDemoLesson({ course_slug: course.slug, lesson_slug: lesson.slug, watched: videoComplete,
      position_seconds: elapsed, reading_confirmed: readingConfirmed, quiz_score: null });
  }, [course.slug, lesson.slug, demo, videoComplete, elapsed, passed, readingConfirmed]);
  const sourceLinks = Array.from(new Set(lessonScenes.flatMap((item) => (
    item.shots?.map((shot) => shot.sourceUrl) ?? [item.sourceUrl]
  ))));

  useEffect(() => {
    if (playback || demo) return;
    const stored = readCourseProgress();
    if (isLessonComplete(stored, course.slug, lesson.slug)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVideoComplete(true);
      setReadingConfirmed(true);
      setPassed(true);
    }
  }, [course.slug, lesson.slug, playback, demo]);

  useEffect(() => {
    if (!playing || productionVideoUrl) return;
    const timer = window.setInterval(() => {
      setElapsed((value) => {
        if (value + 1 >= totalSeconds) {
          setPlaying(false);
          setVideoComplete(true);
          return totalSeconds;
        }
        return value + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, productionVideoUrl, totalSeconds]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [playing, sceneIndex, shotIndex]);

  useEffect(() => {
    if (productionVideoUrl || !playing || !narration || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(currentScene.narration);
    speech.lang = "es-US";
    speech.rate = 0.92;
    const spanishVoice = window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith("es"));
    if (spanishVoice) speech.voice = spanishVoice;
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [currentScene.narration, narration, playing, productionVideoUrl, sceneIndex]);

  function restartVideo() {
    setPlaying(false);
    setElapsed(0);
    if (!readingConfirmed && !passed) setVideoComplete(false);
    if (videoRef.current) videoRef.current.currentTime = 0;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  async function saveCheckpoint(watched: boolean, read: boolean, submit = false) {
    if (!playback || passed) return false;
    const id = ++latestSave.current;
    try {
      const result = await formationApi<{ requested?: boolean }>("progreso", {
        course: course.slug, lesson: lesson.slug, uid: playback.uid,
        seconds: position.current, watched, read,
        ...(submit && { answers, response: agreement }),
        ...(submit && requestsConversation(agreement) && comment.trim() && { comment: comment.trim() }),
      }, playback.userId);
      if (submit) setRequested(!!result.requested);
      if (id === latestSave.current) setSyncFailed(false);
      return true;
    } catch {
      if (id === latestSave.current) setSyncFailed(true);
      return false;
    }
  }

  async function submitQuiz() {
    if (saving || passed) return;
    if (Object.keys(answers).length < lesson.quiz.length) {
      setQuizMessage("Responde las cinco preguntas antes de revisar tu resultado.");
      return;
    }
    if (!agreement) {
      setQuizMessage("Selecciona cómo deseas responder a esta enseñanza.");
      return;
    }

    const result = evaluateLessonQuiz(lesson, answers);
    setQuizResult(result);
    if (!result.passed) {
      setQuizMessage(`Obtuviste ${result.score}/10. Revisa las respuestas marcadas y vuelve a intentarlo con calma.`);
      return;
    }

    if (playback) {
      setSaving(true);
      const saved = await saveCheckpoint(videoComplete, readingConfirmed, true);
      setSaving(false);
      if (!saved) {
        setQuizMessage("Obtuviste 10/10, pero no se guardó. Vuelve a enviar tus respuestas.");
        return;
      }
    } else if (demo) {
      const request = agreement === "continue" ? undefined : { reason: agreement, comment: comment.trim() || null };
      saveDemoLesson({ course_slug: course.slug, lesson_slug: lesson.slug, watched: true,
        position_seconds: elapsed, reading_confirmed: true, quiz_score: 10, wants_help: !!request }, request);
      setRequested(!!request);
    } else {
      completeLesson(course.slug, lesson.slug, result.score);
    }
    setPassed(true);
    setQuizMessage("");
  }

  return (
    <main className="lesson-shell">
      <header className="lesson-header">
        <Link href={home}><ArrowLeft size={18} /> Mi ruta</Link>
        <span>Lección {lesson.order} de {course.lessons.length}</span>
        <strong>{course.title}</strong>
      </header>

      <section className="lesson-title-band">
        <div>
          <p className="eyebrow">{lesson.subtitle}</p>
          <h1>{lesson.title}</h1>
          <p>{lesson.summary}</p>
        </div>
        <div className="lesson-objectives">
          <span>Al terminar podrás:</span>
          {lesson.objectives.map((objective) => <p key={objective}><Check size={15} /> {objective}</p>)}
        </div>
      </section>

      {playback ? (
        <section className="lesson-stream" aria-label="Lección audiovisual">
          <StreamPlayer url={playback.url} position={playback.saved?.watched ? 0 : playback.saved?.position_seconds}
            onCheckpoint={(seconds, watched) => {
              if (passed || videoComplete) return;
              position.current = seconds;
              if (watched) setVideoComplete(true);
              void saveCheckpoint(watched, false);
            }} />
          {syncFailed && !quizMessage && <p role="alert" className="error-text">No se pudo guardar el avance. <button onClick={() => saveCheckpoint(videoComplete, readingConfirmed)}>Reintentar</button></p>}
        </section>
      ) : <section className={`cinema-player ${productionVideoUrl ? "production-video" : ""}`} aria-label="Lección audiovisual">
        <video
          key={productionVideoUrl ?? currentShot.videoUrl}
          ref={videoRef}
          controls={Boolean(productionVideoUrl)}
          muted={!productionVideoUrl}
          loop={!productionVideoUrl}
          playsInline
          preload="metadata"
          poster={`/formacion/${lesson.slug}.webp`}
          onEnded={() => {
            setPlaying(false);
            setElapsed(totalSeconds);
            setVideoComplete(true);
          }}
          onLoadedMetadata={(event) => {
            if (productionVideoUrl && Number.isFinite(event.currentTarget.duration)) {
              setProductionDuration(Math.round(event.currentTarget.duration));
            }
          }}
          onPause={() => productionVideoUrl && setPlaying(false)}
          onPlay={() => productionVideoUrl && setPlaying(true)}
          onTimeUpdate={(event) => {
            if (productionVideoUrl) setElapsed(Math.floor(event.currentTarget.currentTime));
          }}
        >
          <source src={productionVideoUrl ?? currentShot.videoUrl} type="video/mp4" />
        </video>
        <div className="cinema-scrim" />
        {!productionVideoUrl && (playing || elapsed > 0) && (
          <div className="cinema-caption">
            <p>{currentScene.eyebrow}</p>
            <h2>{currentScene.title}</h2>
            <span key={`${sceneIndex}-${shotIndex}`}>{currentCaption}</span>
            <div className="cinema-shot-progress" aria-hidden="true">
              {currentShots.map((shot, index) => (
                <i className={index === shotIndex ? "active" : index < shotIndex ? "seen" : ""} key={shot.videoUrl} />
              ))}
            </div>
          </div>
        )}
        {!playing && elapsed === 0 && (
          <button className="cinema-start" onClick={() => setPlaying(true)}><Play size={19} fill="currentColor" /> Comenzar lección</button>
        )}
        {videoComplete && (
          <div className="cinema-finished"><CheckCircle2 size={28} /><strong>Experiencia audiovisual completada</strong></div>
        )}
        {!productionVideoUrl && (
          <div className="cinema-controls">
            <button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pausar" : "Reproducir"}>
              {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
            </button>
            <button onClick={() => setNarration(!narration)} aria-label={narration ? "Silenciar narración" : "Activar narración"} title={narration ? "Silenciar narración" : "Activar narración"}>
              {narration ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <div className="cinema-timeline"><b style={{ width: `${(elapsed / totalSeconds) * 100}%` }} /></div>
            <span>{formatTime(elapsed)} / {formatTime(totalSeconds)}</span>
            <button onClick={restartVideo} aria-label="Reiniciar"><RotateCcw size={18} /></button>
          </div>
        )}
      </section>}

      {demo && !videoComplete && <div className="demo-skip"><button className="route-link" onClick={() => {
        setPlaying(false);
        setElapsed(totalSeconds);
        setVideoComplete(true);
        readingRef.current?.scrollIntoView({ block: "start" });
      }}>Prueba: pasar a la lectura <ArrowRight size={16} /></button></div>}
      {!productionVideoUrl && !playback && (
        <div className="scene-markers" aria-label="Capítulos de la lección">
          {lessonScenes.map((item, index) => (
            <span className={index === sceneIndex ? "active" : index < sceneIndex ? "seen" : ""} key={item.title}>{index + 1}. {item.title}</span>
          ))}
        </div>
      )}

      <section ref={readingRef} tabIndex={-1} className={`scripture-reading ${videoComplete ? "" : "locked-section"}`}>
        <div className="scripture-icon"><BookOpenCheck size={28} /></div>
        <div>
          <h2>Lectura personal y reflexión</h2>
          {videoComplete && <ScripturePassages passage={lesson.passage} />}
          {lesson.supportingReferences && <p><strong>Referencias de apoyo:</strong> {lesson.supportingReferences}</p>}
          {lesson.reflectionQuestions && lesson.reflectionQuestions.length > 1 && (
            <div className="reflection-list">
              {lesson.reflectionQuestions.slice(1).map((question) => <p key={question}>{question}</p>)}
            </div>
          )}
          {lesson.practice && <p className="weekly-practice"><strong>Práctica semanal:</strong> {lesson.practice}</p>}
          <label className="reading-check">
            <input
              type="checkbox"
              checked={readingConfirmed}
              disabled={!videoComplete || passed || saving}
              onChange={(event) => {
                setReadingConfirmed(event.target.checked);
                if (event.target.checked) void saveCheckpoint(true, true);
              }}
            />
            He leído el pasaje y tomé un momento para reflexionar.
          </label>
        </div>
        {!videoComplete && <div className="section-lock"><Clock3 size={17} /> Completa primero la experiencia audiovisual.</div>}
      </section>

      <section ref={quizRef} tabIndex={-1} className={`lesson-quiz ${readingConfirmed ? "" : "locked-section"}`}>
        <div className="quiz-heading">
          <div>
            <p className="eyebrow">Comprueba lo aprendido</p>
            <h2>Quiz de la lección</h2>
            <p>Cinco preguntas, dos puntos cada una. Puedes repetirlo hasta alcanzar 10/10.</p>
          </div>
          <span className="quiz-score">{passed ? "10/10" : quizResult ? `${quizResult.score}/10` : "Meta 10/10"}</span>
        </div>

        {readingConfirmed && !passed && lesson.quiz.map((question, questionIndex) => {
          const result = quizResult?.results.find((item) => item.id === question.id);
          return (
            <fieldset disabled={saving} className={`quiz-question ${result && !result.correct ? "needs-review" : ""}`} key={question.id}>
              <legend>{questionIndex + 1}. {question.prompt}</legend>
              <div className="quiz-options">
                {question.options.map((option, optionIndex) => (
                  <label className={answers[question.id] === optionIndex ? "selected" : ""} key={option}>
                    <input
                      type="radio"
                      name={question.id}
                      checked={answers[question.id] === optionIndex}
                      onChange={() => {
                        setAnswers({ ...answers, [question.id]: optionIndex });
                        setQuizResult(null);
                        setQuizMessage("");
                      }}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              {result && !result.correct && <p className="quiz-feedback">{result.explanation}</p>}
            </fieldset>
          );
        })}

        {readingConfirmed && !passed && (
          <div className="response-choice" role="group" aria-labelledby="personal-response">
            <h3 id="personal-response">Tu respuesta</h3>
            <p>Tu respuesta no afecta la nota ni tu avance.</p>
            {lessonResponses.map(({ value, label }) => (
              <label key={value} className={agreement === value ? "selected" : ""}>
                <input type="radio" name="agreement" disabled={saving} checked={agreement === value}
                  onChange={() => { setAgreement(value); setQuizMessage(""); }} />
                <span><strong>{label}</strong></span>
              </label>
            ))}
            {requestsConversation(agreement) && <div className="conversation-comment">
              <label htmlFor="conversation">¿Hay algo en particular que te gustaría conversar? <small>Opcional</small></label>
              <textarea id="conversation" disabled={saving} value={comment} maxLength={conversationLimit} rows={3}
                aria-describedby="conversation-info" onChange={event => setComment(event.target.value)} />
              <p id="conversation-info">{playback
                ? "Al aprobar, el equipo pastoral recibirá tu solicitud y podrá leer tu comentario para conversar contigo."
                : "Esta es una prueba. No se enviará ningún aviso ni se contactará a nadie."}</p>
            </div>}
          </div>
        )}

        {!readingConfirmed && <div className="section-lock"><BookOpenCheck size={17} /> Completa la lectura para abrir el quiz.</div>}
        {quizMessage && <p className="quiz-message" role="alert">{quizMessage}</p>}

        {readingConfirmed && !passed && (
          <button className="primary-button quiz-submit" disabled={saving} onClick={submitQuiz}>
            {quizResult ? <RefreshCcw size={18} /> : <CheckCircle2 size={18} />}
            {saving ? "Guardando…" : "Revisar mis respuestas"}
          </button>
        )}

        {passed && (
          <div className="lesson-complete-panel">
            <CheckCircle2 size={30} />
            <div role="status">
              <strong>{seriesEnd ? `¡Completaste ${course.title}!` : "Lección completada"} · 10/10</strong>
              {requested && <>
                {demo && <strong>Solicitud simulada. No se contactó a nadie. Vista previa del mensaje:</strong>}
                <span>Gracias por compartirlo. Un líder de IPC se pondrá en contacto contigo. Mientras tanto, puedes continuar tu formación.</span>
                {demo && <Link href="/prueba/admin/seguimiento" className="conversation-link">Ver bandeja de prueba</Link>}
              </>}
            </div>
            <Link className="primary-button" href={transition?.href ?? (nextLesson ? `${prefix}/formacion/${course.slug}/${nextLesson.slug}` : home)}>
              {transition?.label ?? (nextLesson ? "Siguiente lección" : "Volver a mi ruta")} <ArrowRight size={18} />
            </Link>
          </div>
        )}
      </section>

      <footer className="lesson-footer">
        <Link href={home}><ArrowLeft size={17} /> Volver a mi ruta</Link>
        {productionVideoUrl || playback ? (
          <span>Producción audiovisual: Iglesia Providencia de Cristo</span>
        ) : (
          <span>Material audiovisual de stock: {sourceLinks.map((source, index) => <a href={source} target="_blank" rel="noreferrer" key={source}>Pexels {index + 1}</a>)}</span>
        )}
      </footer>
    </main>
  );
}
