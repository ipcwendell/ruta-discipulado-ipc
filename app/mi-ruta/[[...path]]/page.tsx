import { notFound } from "next/navigation";
import { JourneyView } from "@/components/JourneyView";
import { accountsEnabled } from "@/lib/formationServer";

export default async function MyPath({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  if (!accountsEnabled || path.length > 1 || (path.length && !["resultado", "mision", "lectura"].includes(path[0]))) notFound();
  return <JourneyView key={path.join("/")} path={["/mi-ruta", ...path].join("/")} />;
}
