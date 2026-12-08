import BrowsingShell from "@/components/shell/BrowsingShell";
import WelcomeCard from "@/components/WelcomeCard";
import { WelcomeFrame } from "@/components/WelcomeGate";
import { requireBrowsingStudent } from "@/lib/browsing-auth";
import WelcomeContinueButton from "./WelcomeContinueButton";

export const metadata = {
  title: "Bienvenido - Profe Kyle",
};

export default async function WelcomePage() {
  const { preview } = await requireBrowsingStudent("/welcome");

  return (
    <BrowsingShell
      previewLevel={preview?.level ?? null}
      askSurface="inicio"
    >
      <WelcomeFrame frame="browsing">
        <WelcomeCard>
          <WelcomeContinueButton />
        </WelcomeCard>
      </WelcomeFrame>
    </BrowsingShell>
  );
}