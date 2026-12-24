"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formationApi } from "@/lib/formationClient";

type Summary = {
  requested: string | null;
  gifts: string[];
  nextStep?: string;
  lessons: { title: string; status: string; help: boolean }[];
};

export function useJourneyReports(ids: string[]) {
  const key = ids.join(",");
  const [reports, setReports] = useState<Record<string, Summary>>({});
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!key) return;
    let active = true;
    async function load() {
      const pending = key.split(",");
      const results: Record<string, Summary> = {};
      while (pending.length && active) {
        Object.assign(results, await formationApi("participantes", { ids: pending.splice(0, 50) }));
      }
      if (active) { setReports(results); setFailed(false); }
    }
    void load().catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [key]);
  return { reports, failed };
}

export function JourneyReport({ report, detail = false }: { report: Summary; detail?: boolean }) {
  const count = report.lessons.filter(item => item.status === "10/10").length;
  const questions = report.lessons.filter(item => item.help);
  const summary = <>
    <strong>{count}/{report.lessons.length} lecciones</strong>
    {questions.length > 0 && <p><Link href="/admin/seguimiento" className="conversation-link">Conversaciones</Link>: {detail ? questions.map(item => item.title).join(", ") : questions.length}</p>}
    {report.requested && <p>Pidió contacto · {new Date(report.requested).toLocaleDateString("es-US")}</p>}
  </>;
  if (!detail) return <>{summary}{report.gifts.length > 0 && <p>{report.gifts[0]}</p>}</>;
  return <section className="answers-section">
    <h2>Ruta de formación</h2>
    {summary}
    {report.gifts.length > 0 && <><p>Dones: {report.gifts.join(", ")}</p><p>{report.nextStep}</p></>}
    <details><summary>Ver avance por lección</summary>
      {report.lessons.map(item => <div key={item.title} className="answer-line">
        <span>{item.title}</span><strong>{item.status}</strong>
      </div>)}
    </details>
  </section>;
}
