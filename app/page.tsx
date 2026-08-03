import { ArrowRight, Clock, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { RoutePill } from "@/components/RoutePill";

export default function Home() {
  return (
    <main className="home-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Iglesia Providencia de Cristo</p>
          <h1>Descubre tu proximo paso</h1>
          <p className="lead">Completa una guia sencilla para identificar donde te encuentras dentro de la Ruta de Discipulado IPC o explorar tus dones espirituales para servir con mayor claridad.</p>
          <div className="hero-actions">
            <a className="primary-button" href="/diagnostico">Ruta de Discipulado <ArrowRight size={19} /></a>
            <a className="secondary-button" href="/dones"><Sparkles size={18} /> Dones Espirituales</a>
            <span><Clock size={17} /> Tiempo aproximado: 5-12 minutos.</span>
          </div>
        </div>
        <div className="hero-panel" aria-label="Ruta visual">
          <RoutePill />
          <div className="mini-cards">
            <article><HeartHandshake size={22} /><strong>Un paso con calma</strong><p>Responde con libertad. Esto no es un examen; es una guia sencilla para conversar y crecer acompanado.</p></article>
            <article><Sparkles size={22} /><strong>Dones para servir</strong><p>Explora patrones visibles de gracia, servicio y llamado para encontrar espacios saludables donde aportar.</p></article>
            <article><ShieldCheck size={22} /><strong>Datos protegidos</strong><p>Las respuestas se guardan con consentimiento y acceso administrativo privado.</p></article>
          </div>
        </div>
      </section>
    </main>
  );
}
