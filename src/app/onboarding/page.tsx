import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth/session";
import { getTranslations } from "next-intl/server";
import { AuthColumnShell } from "@/components/auth-column-shell";
import { OnboardingFlow } from "@/features/profile/components/onboarding-flow";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("onboardingTitle") };
}

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (user.profile) redirect("/feed");

  const defaultName = user.email.split("@")[0].replace(/[._]/g, " ");

  return (
    <AuthColumnShell>
      <OnboardingFlow defaultName={defaultName} />
    </AuthColumnShell>
  );
}
