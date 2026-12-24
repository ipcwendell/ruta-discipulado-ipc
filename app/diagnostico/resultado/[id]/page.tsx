import { ResultView } from "@/components/ResultView";
import { accountsEnabled } from "@/lib/formationServer";

export default async function ResultadoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ResultView id={id} allowEmail={!accountsEnabled} />;
}
