import { ArrowRight, Clock, HeartHandshake, ShieldCheck } from "lucide-react";
import { RoutePill } from "@/components/RoutePill";

export default function Home() {
  return (
    <main className="home-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Iglesia Providencia de Cristo</p>
          <h1>Descubre tu proximo paso</h1>
          <p className="lead">Completa este diagnostico para identificar donde te encuentras dentro de la Ruta de Discipulado IPC y cual puede ser tu proximo paso.</p>
          <div className="hero-actions">
            <a className="primary-button" href="/diagnostico">Comenzar diagnostico <ArrowRight size={19} /></a>
            <span><Clock size={17} /> Tiempo aproximado: 5-7 minutos.</span>
          </div>
        </div>
        <div className="hero-panel" aria-label="Ruta visual">
          <RoutePill />
          <div className="mini-cards">
            <article><HeartHandshake size={22} /><strong>Un paso con calma</strong><p>Responde con libertad. Esto no es un examen; es una guia sencilla para conversar y crecer acompanado.</p></article>
            <article><ShieldCheck size={22} /><strong>Datos protegidos</strong><p>Las respuestas se guardan con consentimiento y acceso administrativo privado.</p></article>
          </div>
        </div>
      </section>
    </main>
  );
}
