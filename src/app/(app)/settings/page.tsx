import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { ProfileEditor } from "@/features/profile/components/profile-editor";
import { ThemeToggle } from "@/components/theme-toggle";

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
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-title">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <ThemeToggle />
      </div>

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
          emailOnCollab: profile.emailOnCollab,
          emailOnInterest: profile.emailOnInterest,
          emailDigest: profile.emailDigest,
          links: (profile.links as Record<string, string> | null) ?? {},
        }}
      />
    </div>
  );
}
