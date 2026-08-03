"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import { gifts, type GiftKey } from "@/config/gifts";

type GiftScore = {
  gift: GiftKey;
  name: string;
  total: number;
  percentage: number;
  summary: string;
  ministryFit: string[];
  nextStep: string;
};

type GiftResultData = {
  id: string;
  participant_name: string;
  top_gifts: GiftScore[];
  gift_scores: Record<GiftKey, GiftScore>;
  next_step: string;
  pastoral_note: string;
};

export function GiftsResultView({ id }: { id: string }) {
  const [data, setData] = useState<GiftResultData | null>(null);

  useEffect(() => {
    fetch(`/api/gift-assessments/${id}/public`).then((response) => response.json()).then(setData);
  }, [id]);

  if (!data) {
    return <main className="app-shell narrow"><section className="survey-card"><RefreshCcw className="spin" /> Cargando resultado...</section></main>;
  }

  const primary = data.top_gifts[0];

  return (
    <main className="app-shell narrow">
      <section className="result-hero">
        <p className="eyebrow">Resultado de {data.participant_name}</p>
        <h1>Tus dones principales</h1>
        <p className="role-line"><Sparkles size={20} /> Don principal: <strong>{primary.name}</strong></p>
        <p>{data.pastoral_note}</p>
      </section>

      <section className="result-grid">
        <div>
          <h2>Perfil de dones</h2>
          {gifts.map((gift) => (
            <div className="score-row" key={gift.key}>
              <span>{gift.name}</span>
              <div><b style={{ width: `${data.gift_scores[gift.key]?.percentage ?? 0}%` }} /></div>
              <strong>{data.gift_scores[gift.key]?.percentage ?? 0}%</strong>
            </div>
          ))}
        </div>
        <div>
          <h2>Top 5</h2>
          {data.top_gifts.map((gift, index) => (
            <article className="soft-chip" key={gift.gift}>
              <strong>{index + 1}. {gift.name}</strong>
              <p>{gift.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="next-step">
        <h2>Posibles espacios para servir</h2>
        <div className="gift-chip-row">
          {primary.ministryFit.map((item) => <span className="stage-tag" key={item}>{item}</span>)}
        </div>
      </section>

      <section className="next-step">
        <h2>Tu proximo paso</h2>
        <p>{data.next_step}</p>
      </section>

      <Link className="secondary-button link-button" href="/"><ArrowLeft size={18} /> Volver a la pagina principal</Link>
    </main>
  );
}
