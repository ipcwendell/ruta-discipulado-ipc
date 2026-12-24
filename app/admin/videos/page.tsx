import { VideoManager } from "@/components/VideoManager";
import { accountsEnabled, localPreview } from "@/lib/formationServer";

export default function VideosPage() {
  return <VideoManager enabled={accountsEnabled} preview={localPreview} />;
}
