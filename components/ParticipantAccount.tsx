"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Mail, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { createClientSupabase } from "@/lib/supabase";
import { participantName } from "@/lib/formation";
import { formationCourses } from "@/config/courses";

const courseKey = "ipc-pending-course";
const linkError = "No pudimos confirmar el enlace. Solicita otro y ábrelo en el mismo navegador donde lo pediste.";

// Course selection is optional; authentication must not depend on local storage.
function rememberCourse(course?: string) {
  try {
    if (course) localStorage.setItem(courseKey, course);
    else localStorage.removeItem(courseKey);
  } catch { /* Storage is disabled. The return URL still identifies the series. */ }
}

function returnCourse(url: URL, course?: string) {
  if (url.searchParams.has("curso")) return course;
  try {
    const pending = localStorage.getItem(courseKey);
    return formationCourses.find(c => c.slug === pending)?.slug ?? course;
  } catch {
    return course;
  }
}

function formationUrl(course?: string) {
  return course ? `/formacion?curso=${course}` : "/mi-ruta";
}

export function ParticipantAccount({ enabled, course }: { enabled: boolean; course?: string }) {
  const [email, setEmail] = useState("");
  const [account, setAccount] = useState("");
  const [name, setName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(enabled);
  const [message, setMessage] = useState("");
  const back = formationUrl(course);
  const accountUrl = course ? `/formacion/cuenta?curso=${course}` : "/formacion/cuenta";

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const url = new URL(window.location.href);
    const callback = url.searchParams.has("code");
    const failed = url.searchParams.has("error") || new URLSearchParams(url.hash.slice(1)).has("error");
    const { auth } = createClientSupabase();
    auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (callback || failed) {
        // The browser client exchanges a valid PKCE code and removes it from the URL.
        const invalid = failed || error || !data.session || new URL(window.location.href).searchParams.has("code");
        if (!invalid) {
          const selected = returnCourse(url, course);
          rememberCourse();
          window.location.replace(formationUrl(selected));
          return;
        }
        window.history.replaceState(window.history.state, "", accountUrl);
        setMessage(linkError);
      }
      setAccount(data.session?.user.email ?? "");
      setName(participantName(data.session?.user.user_metadata?.ipc_display_name));
    }).catch(() => { if (active) setMessage("No pudimos comprobar la sesión. Vuelve a intentarlo."); })
      .finally(() => { if (active) setBusy(false); });
    const { data } = auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        setAccount("");
        setName("");
        setEmail("");
      }
      if (event === "SIGNED_IN" && session) {
        setAccount(session.user.email ?? "");
        setName(participantName(session.user.user_metadata?.ipc_display_name));
        setSent(false);
        setCode("");
        setMessage("");
      }
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [enabled, course, accountUrl]);

  async function saveName(event: React.FormEvent) {
    event.preventDefault();
    if (!account || busy || savingName) return;
    const displayName = participantName(name);
    if (name.trim() && !displayName) {
      setMessage("Escribe tu nombre, sin dirección de correo.");
      return;
    }
    setSavingName(true);
    setMessage("");
    try {
      const { auth } = createClientSupabase();
      const { data: { session } } = await auth.getSession();
      if (session?.user.email !== account) throw new Error();
      const { error } = await auth.updateUser({ data: { ipc_display_name: displayName } });
      if (error) throw error;
      window.location.replace(back);
    } catch {
      setMessage("No pudimos guardar tu nombre. Inténtalo de nuevo.");
    } finally {
      setSavingName(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!enabled || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const { auth } = createClientSupabase();
      if (account) {
        const { error } = await auth.signOut({ scope: "local" });
        if (error) throw error;
        window.location.replace("/");
      } else if (!sent) {
        const { error } = await auth.signInWithOtp({
          email: email.trim(),
          options: { shouldCreateUser: true, emailRedirectTo: new URL(accountUrl, window.location.origin).href },
        });
        if (error) {
          if (error.status === 429) setMessage("Se alcanzó el límite de envíos. Espera antes de volver a intentarlo.");
          else if (error.code === "email_address_not_authorized") setMessage("El servicio de correo de IPC todavía no puede enviar a esta dirección.");
          else throw error;
          return;
        }
        rememberCourse(course);
        setSent(true);
      } else {
        const { data, error } = await auth.verifyOtp({ type: "email", email: email.trim(), token: code.trim() });
        if (error || !data.session) throw error;
        rememberCourse();
        window.location.replace(back);
      }
    } catch {
      setMessage(account ? "No pudimos cerrar la sesión." : sent ? "Código inválido o vencido. Revisa el correo o solicita otro código."
        : "No pudimos enviar el correo de acceso. Revisa la dirección e inténtalo en un minuto.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="formation-shell participant-account">
      <div className="account-body">
        <Link href={course || account ? back : "/"}><ArrowLeft size={17} /> {course ? "Volver a la serie" : account ? "Volver a mi ruta" : "Inicio"}</Link>
        <p className="eyebrow">Ruta de Discipulado IPC</p>
        <h1>{account ? "Mi cuenta" : sent ? "Revisa tu correo" : "Tu camino en IPC"}</h1>
        {account && <form onSubmit={saveName} className="account-profile">
          <p>{account}</p>
          <label>Editar nombre
            <input autoComplete="given-name" placeholder="Tu nombre (opcional)" maxLength={40}
              disabled={busy || savingName} value={name} onChange={event => setName(event.target.value)} />
          </label>
          <button className="primary-button" disabled={busy || savingName}>
            {savingName ? "Guardando…" : "Guardar y volver"} <ArrowRight size={18} />
          </button>
        </form>}
        <form onSubmit={submit}>
          {account ? <Link href={back}>{course ? "Ir a mi serie" : "Mi ruta"} <ArrowRight size={18} /></Link> : sent ? (
            <>
              <p role="status">Busca el mensaje en <strong>{email}</strong>. Escribe el código aquí o abre el enlace en este mismo navegador.</p>
              <label>Código de acceso<input key="code" required autoFocus autoComplete="one-time-code" inputMode="numeric"
                pattern="[0-9]{6,10}" value={code} onChange={e => setCode(e.target.value.trim())} /></label>
            </>
          ) : (
            <>
              <p>Entra o crea tu cuenta para guardar tus lecciones y retomarlas en cualquier dispositivo.</p>
              <label>Correo electrónico<input required disabled={busy || !enabled} type="email" autoComplete="email" value={email}
                placeholder="nombre@ejemplo.com" onChange={e => setEmail(e.target.value)} /></label>
            </>
          )}
          {!enabled && <p role="status">El acceso por correo estará disponible cuando se active Formación.</p>}
          {message && <p className="error-text" role="alert">{message}</p>}
          <button type="submit" className={account ? "secondary-button" : "primary-button"} disabled={busy || savingName || !enabled}>
            {account ? <LogOut size={18} /> : sent ? <ArrowRight size={18} /> : <Mail size={18} />}
            {busy ? "Un momento…" : account ? "Cerrar sesión" : sent ? "Entrar" : "Recibir correo de acceso"}
          </button>
          {sent && !account && <button type="button" disabled={busy} onClick={() => { setSent(false); setMessage(""); setCode(""); }}>Cambiar correo o solicitar otro mensaje</button>}
        </form>
      </div>
    </main>
  );
}
