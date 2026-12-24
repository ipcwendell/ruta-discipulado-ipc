import { JourneyHome } from "@/components/JourneyHome";
import { accountsEnabled } from "@/lib/formationServer";
import { EmailReturn } from "@/components/EmailReturn";

export default function Home() {
  return <>
    {accountsEnabled && <EmailReturn />}
    <JourneyHome enabled={accountsEnabled} />
  </>;
}
