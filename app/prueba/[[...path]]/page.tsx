import { notFound } from "next/navigation";
import { JourneyView } from "@/components/JourneyView";
import { ConversationInbox } from "@/components/ConversationInbox";

export default async function Preview({ params }: { params: Promise<{ path?: string[] }> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { path = [] } = await params;
  if (path.join("/") === "admin/seguimiento") return <ConversationInbox demo />;
  return <JourneyView key={path.join("/")} path={"/" + path.join("/")} demo />;
}
