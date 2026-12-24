import type { Metadata } from "next";
import { Suspense } from "react";
import { FormationDashboard } from "@/components/FormationDashboard";
import { accountsEnabled, localPreview } from "@/lib/formationServer";

export const metadata: Metadata = {
  title: "Formación IPC",
  description: "Series bíblicas para conocer la identidad, doctrina y camino de discipulado de Iglesia Providencia de Cristo.",
};

export default function FormationPage() {
  return (
    <Suspense fallback={<main className="formation-shell" aria-busy="true" />}>
      <FormationDashboard accountsEnabled={accountsEnabled} localPreview={localPreview} />
    </Suspense>
  );
}
