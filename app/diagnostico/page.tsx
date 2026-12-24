import { DiagnosticForm } from "@/components/DiagnosticForm";
import { JourneyView } from "@/components/JourneyView";
import { accountsEnabled } from "@/lib/formationServer";

export default function DiagnosticoPage() {
  return accountsEnabled ? <JourneyView path="/diagnostico" /> : <DiagnosticForm />;
}
