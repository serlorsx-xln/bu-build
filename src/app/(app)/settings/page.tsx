import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { ProfileEditor } from "@/features/profile/components/profile-editor";
import { PageFrame } from "@/components/page-frame";
import { PageHeader } from "@/components/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("settingsTitle") };
}

export default async function SettingsPage() {
  const user = await pageRequireVerifiedStudent();
  const profile = await db.profile.findUnique({
    where: { userId: user.id },
  });
  if (!profile) redirect("/onboarding");
  const t = await getTranslations("settings");

  return (
    <PageFrame width="wide">
      <PageHeader title={t("title")} />

      <ProfileEditor
        initial={{
          name: profile.name,
          username: profile.username,
          headline: profile.headline ?? "",
          bio: profile.bio ?? "",
          avatarUrl: profile.avatarUrl,
          bannerUrl: profile.bannerUrl,
          skills: profile.skills,
          interests: profile.interests,
          faculty: profile.faculty ?? "",
          major: profile.major ?? "",
          year: profile.year,
          openToCollab: profile.openToCollab,
          lookingFor: profile.lookingFor ?? "",
          emailOnCollab: profile.emailOnCollab,
          emailOnInterest: profile.emailOnInterest,
          emailDigest: profile.emailDigest,
          links: (profile.links as Record<string, string> | null) ?? {},
        }}
      />
    </PageFrame>
  );
}
