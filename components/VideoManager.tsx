"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpFromLine, Check, CirclePlay, CloudUpload, Eye, EyeOff, FileDown, LogOut, RefreshCcw, X } from "lucide-react";
import type { Upload } from "tus-js-client";
import { formationCourses, type CourseLesson } from "@/config/courses";
import { findRow, type Draft, type VideoLibrary, type VideoRecord } from "@/lib/formation";
import { AccessError, formationApi } from "@/lib/formationClient";
import { createClientSupabase } from "@/lib/supabase";
import { recordingScript } from "@/lib/recordingScript";
import { StreamPlayer } from "./StreamPlayer";
import "./videoManager.css";

type Selection = { lesson: CourseLesson; record?: VideoRecord; mode: "upload" | "draft" | "published" };
const message = (err: unknown) => err instanceof AccessError ? err.message : "No pudimos conectar. Vuelve a intentarlo.";
const login = "/admin/login?destino=videos";

export function VideoManager({ enabled, preview }: { enabled: boolean; preview: boolean }) {
  const [library, setLibrary] = useState<VideoLibrary | null>(preview ? { connected: false, videos: [] } : null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [course, setCourse] = useState(formationCourses[0]);
  const [selected, setSelected] = useState<Selection | null>(null);
  const [checking, setChecking] = useState(false);
  const load = useCallback(async () => {
    if (!enabled) return;
    setChecking(true);
    try {
      const result = await formationApi<VideoLibrary>("videos");
      setLibrary(result);
      setError("");
    } catch (err) {
      setLibrary(null);
      if (err instanceof AccessError && err.status === 401) window.location.replace(login);
      else setError(message(err));
    } finally {
      setChecking(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const { data } = createClientSupabase().auth.onAuthStateChange(event => {
      if (event === "SIGNED_OUT") window.location.replace(login);
    });
    return () => data.subscription.unsubscribe();
  }, [enabled, load]);

  if (!library) return (
    <main className="formation-shell participant-account">
      <div className="account-body">
        <h1>Videos de formación</h1>
        <p role="status">{error || (enabled ? "Verificando acceso…" : "El administrador de videos todavía no está activo.")}</p>
        {error && <Link href={login}>Acceso administrativo</Link>}
        <Link href="/formacion">Volver a Formación</Link>
      </div>
    </main>
  );

  const count = course.lessons.filter(lesson => findRow(library.videos, course.slug, lesson.slug)?.published_uid).length;
  return (
    <main className="formation-shell video-manager">
      <header className="library-bar">
        <div className="formation-width">
          <Link href={preview ? "/formacion" : "/admin"}><ArrowLeft size={17} /> {preview ? "Formación IPC" : "Panel IPC"}</Link>
          <Link href={`/formacion?curso=${course.slug}`}>Ver serie <Eye size={17} /></Link>
          {!preview && <button aria-label="Cerrar sesión" title="Cerrar sesión" onClick={async () => {
            await createClientSupabase().auth.signOut({ scope: "local" });
            window.location.replace(login);
          }}><LogOut size={18} /></button>}
        </div>
      </header>
      <section className="formation-width">
        <p className="eyebrow">Administración</p>
        <h1>Videos de formación</h1>
        <nav aria-label="Series">
          {formationCourses.map(item => <button key={item.slug} aria-pressed={course.slug === item.slug}
            onClick={() => { setCourse(item); setNotice(""); }}>{item.title}</button>)}
        </nav>
        {preview ? <p className="library-notice">Vista previa local. La subida y publicación están desactivadas.</p> :
          <div className="stream-connection" data-ok={library.connected}>
            <span role="status">{checking ? "Comprobando Stream…" : library.connected ? "Cloudflare Stream conectado" : library.connectionError}</span>
            <button disabled={checking} onClick={load} aria-label="Verificar conexión" title="Verificar conexión">
              <RefreshCcw size={16} />
            </button>
          </div>}
        {notice && <p className="library-notice" role="status">{notice}</p>}
        <div className="library-heading"><h2>{course.title}</h2><span>{count} de {course.lessons.length} publicados</span></div>
        {course.lessons.map(lesson => {
          const record = findRow(library.videos, course.slug, lesson.slug);
          const published = !!record?.published_uid;
          const draft = !!record?.draft_uid;
          function open(mode: Selection["mode"]) {
            setNotice("");
            setSelected({ lesson, record, mode });
          }
          return <article key={lesson.slug}>
            <Image src={`/formacion/${lesson.slug}.webp`} alt="" width={132} height={74} unoptimized />
            <div>
              <p>Lección {String(lesson.order).padStart(2, "0")}</p>
              <h3>{lesson.title}</h3>
            </div>
            <span className="publication-status" data-live={published}>
              {published ? draft ? "Publicado · Con borrador" : "Publicado" : draft ? "Borrador" : "Pendiente"}
            </span>
            <div className="library-tools">
              <button title="Descargar guion" aria-label={`Descargar guion: ${lesson.title}`} onClick={() => {
                const script = recordingScript(course, lesson);
                const download = document.createElement("a");
                download.download = script.filename;
                download.href = URL.createObjectURL(new Blob([script.text], { type: "text/plain;charset=utf-8" }));
                download.click();
                window.setTimeout(() => URL.revokeObjectURL(download.href), 1000);
              }}><FileDown size={17} /> Guion</button>
              {published && <button title="Ver publicado" aria-label={`Ver publicado: ${lesson.title}`} onClick={() => open("published")}><CirclePlay size={21} /></button>}
              {draft && <button className="secondary-button" onClick={() => open("draft")}><Eye size={16} /> Revisar</button>}
              <button className="primary-button" aria-label={`${published || draft ? "Reemplazar" : "Subir video"}: ${lesson.title}`}
                onClick={() => open("upload")}><CloudUpload size={17} /> {published || draft ? "Reemplazar" : "Subir video"}</button>
            </div>
          </article>;
        })}
      </section>
      {selected && <VideoEditor selection={selected} course={course.slug} connected={library.connected}
        close={(result) => { setSelected(null); setNotice(result ?? ""); void load(); }} />}
    </main>
  );
}

function VideoEditor({ selection, course, connected, close }: {
  selection: Selection; course: string; connected: boolean; close: (notice?: string) => void;
}) {
  const { lesson, record, mode } = selection;
  const dialog = useRef<HTMLDialogElement>(null);
  const uploader = useRef<Upload | null>(null);
  const active = useRef(false);
  const [file, setFile] = useState<File | null>(null);
  const [local, setLocal] = useState("");
  const [duration, setDuration] = useState(0);
  const [uid, setUid] = useState(mode === "upload" ? null : mode === "draft" ? record?.draft_uid : record?.published_uid);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [interrupted, setInterrupted] = useState(false);
  const [retry, setRetry] = useState(0);
  const [retiring, setRetiring] = useState(false);

  useEffect(() => {
    active.current = true;
    const modal = dialog.current!;
    modal.showModal();
    return () => {
      active.current = false;
      modal.close();
      void uploader.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocal(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    async function check() {
      try {
        const result = await formationApi<Draft>("videos", { course, lesson: lesson.slug, action: "preview", uid });
        if (cancelled) return;
        setDraft(result);
        if (result.state === "processing") timer = setTimeout(check, 6000);
      } catch (err) {
        if (!cancelled) setError(message(err));
      }
    }
    void check();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [uid, retry, course, lesson.slug]);

  async function upload() {
    if (!file || busy || !connected) return;
    setError("");
    setInterrupted(false);
    setBusy(true);
    try {
      if (uploader.current) {
        uploader.current.start();
        return;
      }
      const { Upload } = await import("tus-js-client");
      const result = await formationApi<{ uploadUrl: string; uid: string }>("videos", {
        course, lesson: lesson.slug, action: "upload", size: file.size,
      });
      if (!active.current) return;
      uploader.current = new Upload(file, {
        uploadUrl: result.uploadUrl, chunkSize: 10 * 1024 * 1024, storeFingerprintForResuming: false,
        retryDelays: [0, 2000, 5000, 10000],
        onProgress: (done, total) => setPercent(Math.round(done / total * 100)),
        onError: () => { setInterrupted(true); setError("La subida se interrumpió. Puedes reanudarla."); setBusy(false); },
        onSuccess: () => { setBusy(false); setUid(result.uid); setFile(null); },
      });
      uploader.current.start();
    } catch (err) { setBusy(false); setError(message(err)); }
  }

  async function save(action: "publish" | "retire") {
    setBusy(true);
    setError("");
    try {
      await formationApi("videos", { course, lesson: lesson.slug, uid, action });
      close(action === "publish" ? `Publicado: ${lesson.title}` : "Video retirado y guardado como borrador.");
    } catch (err) { setError(message(err)); setBusy(false); }
  }

  return (
    <dialog ref={dialog} className="video-editor" aria-labelledby="editor-title" onCancel={event => {
      event.preventDefault();
      if (!busy) close();
    }}>
      <header>
        <p className="eyebrow">{mode === "published" ? "Video publicado" : uid ? "Borrador" : "Nuevo video"}</p>
        <button aria-label="Cerrar" title="Cerrar" onClick={() => close()} disabled={busy}><X size={20} /></button>
      </header>
      <h2 id="editor-title">{lesson.title}</h2>
      {!uid ? <>
        {record?.draft_uid && <p>La carga sustituirá el borrador actual.</p>}
        {record?.published_uid && <p>La versión publicada seguirá disponible hasta publicar el reemplazo.</p>}
        <label className="choose-mp4">
          <ArrowUpFromLine size={25} />
          <strong>{file?.name ?? "Seleccionar MP4"}</strong>
          <span>5 a 60 minutos · Hasta 5 GB</span>
          <input type="file" accept="video/mp4,.mp4" disabled={busy} onChange={e => {
            const value = e.target.files?.[0];
            if (!value) return;
            setPercent(0); setDuration(0); setLocal(""); setInterrupted(false); uploader.current = null;
            const valid = /\.mp4$/i.test(value.name) && value.size > 0 && value.size <= 5 * 1024 ** 3;
            setFile(valid ? value : null);
            setError(valid ? "" : "Selecciona un archivo MP4 de hasta 5 GB.");
            e.target.value = "";
          }} />
        </label>
        {local && <video src={local} controls playsInline onLoadedMetadata={e => {
          const seconds = e.currentTarget.duration;
          if (seconds >= 300 && seconds <= 3600) setDuration(seconds);
          else setError("La grabación debe durar entre 5 y 60 minutos.");
        }} onError={() => { setDuration(0); setError("No pudimos reproducir el MP4."); }} />}
        {busy && <p role="status">Subiendo {percent}% <progress value={percent} max={100} /></p>}
        {!connected && <p>Solo vista previa. No se enviará el archivo.</p>}
        <footer>
          {busy && <button onClick={() => { void uploader.current?.abort(); close(); }}>Cancelar subida</button>}
          <button className="primary-button" disabled={!duration || !connected || busy} onClick={upload}>
            <CloudUpload size={17} /> {interrupted ? "Reanudar" : "Subir borrador"}
          </button>
        </footer>
      </> : <>
        {!draft?.url && !error && <p role="status">{draft?.state === "failed" ? "Falló el procesamiento. Reemplaza el archivo." : "Procesando video. Puedes cerrar esta ventana y volver a revisarlo."}</p>}
        {draft?.url && <StreamPlayer url={draft.url} key={draft.url} />}
        {draft?.duration && (draft.duration < 300 || draft.duration > 3600) ? <p>El video debe durar entre 5 y 60 minutos.</p> : null}
        <footer>
          {error && <button onClick={() => { setRetry(n => n + 1); setError(""); }}><RefreshCcw size={16} /> Revisar estado</button>}
          {mode === "published" ? !record?.draft_uid && <button disabled={busy || !connected} onClick={() => retiring ? save("retire") : setRetiring(true)}>
            <EyeOff size={16} />{retiring ? "Confirmar retiro" : "Retirar de la serie"}
          </button> : <button className="primary-button" onClick={() => save("publish")}
            disabled={!connected || busy || !draft?.url || draft.duration < 300 || draft.duration > 3600}>
            <Check size={18} /> {record?.published_uid ? "Publicar reemplazo" : "Publicar"}
          </button>}
        </footer>
      </>}
      {error && <p className="error-text" role="alert">{error}</p>}
    </dialog>
  );
}
