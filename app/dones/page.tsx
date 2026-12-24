import { GiftsForm } from "@/components/GiftsForm";
import { JourneyView } from "@/components/JourneyView";
import { accountsEnabled } from "@/lib/formationServer";

export default function DonesPage() {
  return accountsEnabled ? <JourneyView path="/dones" /> : <GiftsForm />;
}
