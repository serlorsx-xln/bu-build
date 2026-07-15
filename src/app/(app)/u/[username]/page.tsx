import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import {
  Briefcase,
  GraduationCap,
  Handshake,
  Pencil,
  Rocket,
  FolderOpen,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getProfileByUsername,
  getProfileProjects,
  getCollaborationStats,
} from "@/features/profile/queries";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/user-avatar";
import { UserDisplayName } from "@/components/user-display-name";
import { formatUserLabel } from "@/lib/user-label";
import { PageBanner } from "@/components/page-banner";
import { EmptyState } from "@/components/empty-state";
import { ProjectCard } from "@/features/projects/components/project-card";
import { attachViewerInterest } from "@/features/projects/viewer-interest";
import { MessageButton } from "@/features/messaging/components/message-button";
import { env } from "@/lib/env";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const [profile, t] = await Promise.all([
    getProfileByUsername(username),
    getTranslations("metadata"),
  ]);
  if (!profile) return { title: t("profileNotFound") };
  return {
    title: formatUserLabel(profile.name, profile.username),
    description: profile.headline ?? t("profileDescription", { name: profile.name, appName: env.appName }),
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username);
  if (!profile) notFound();

  const [me, projectsRaw, stats, t, settingsT] = await Promise.all([
    getCurrentUser(),
    getProfileProjects(profile.userId),
    getCollaborationStats(profile.userId),
    getTranslations("profile"),
    getTranslations("settings"),
  ]);
  const projects = await attachViewerInterest(projectsRaw, me?.id);
  const isMe = me?.id === profile.userId;
  const links = (profile.links as Record<string, string> | null) ?? {};

  return (
    <div className="mx-auto max-w-4xl isolate">
      <PageBanner
        src={profile.bannerUrl}
        heightClass="h-32 sm:h-44"
      />

      <div className="relative z-10 px-1 sm:px-6">
        <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <UserAvatar
              name={profile.name}
              src={profile.avatarUrl}
              label={formatUserLabel(profile.name, profile.username)}
              className="size-24 border-4 border-background shadow-soft sm:size-28"
            />
            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2 pb-1">
                <h1 className="text-2xl font-bold tracking-tight">
                  <UserDisplayName
                    name={profile.name}
                    username={profile.username}
                  />
                </h1>
                {profile.openToCollab && (
                  <Badge variant="success" className="gap-1">
                    <Handshake className="size-3" /> {t("openToCollab")}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {isMe ? (
              <Button asChild variant="outline">
                <Link href="/settings">
                  <Pencil className="size-4" /> {t("editProfile")}
                </Link>
              </Button>
            ) : (
              me && <MessageButton targetUserId={profile.userId} />
            )}
          </div>
        </div>

        {profile.headline && (
          <p className="mt-4 text-base font-medium">{profile.headline}</p>
        )}
        {profile.bio && (
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {profile.bio}
          </p>
        )}

        {/* Meta row */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {(profile.faculty || profile.major) && (
            <span className="flex items-center gap-1.5">
              <GraduationCap className="size-4" />
              {[profile.major, profile.faculty].filter(Boolean).join(" · ")}
              {profile.year
                ? ` · ${t("yearLabel", { year: profile.year })}`
                : ""}
            </span>
          )}
          {Object.entries(links)
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <a
                key={k}
                href={v.startsWith("http") ? v : `https://${v}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {settingsT(`linkLabels.${k}` as "linkLabels.website")}
              </a>
            ))}
        </div>

        {/* Stats */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-border/60">
          <Stat icon={Rocket} label={t("projects")} value={stats.projects} />
          <Stat
            icon={Handshake}
            label={t("collaborations")}
            value={stats.accepted}
          />
          <Stat
            icon={Briefcase}
            label={t("contributedTo")}
            value={stats.contributions}
          />
        </div>

        {/* Skills & interests */}
        {(profile.skills.length > 0 || profile.interests.length > 0) && (
          <div className="mt-6 space-y-4">
            {profile.skills.length > 0 && (
              <div>
                <p className="mb-2 text-sm text-muted-foreground">{t("skills")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((s) => (
                    <Badge key={s} variant="secondary">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {profile.interests.length > 0 && (
              <div>
                <p className="mb-2 text-sm text-muted-foreground">{t("interests")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.interests.map((s) => (
                    <Badge key={s} variant="outline">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Projects */}
        <div className="mt-8">
          <h2 className="mb-4 text-base font-semibold tracking-tight">
            {t("projects")}
          </h2>
          {projects.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title={isMe ? t("noProjectsOwn") : t("noProjects")}
              description={isMe ? t("shareFirst") : undefined}
              action={
                isMe ? (
                  <Button asChild>
                    <Link href="/new">{t("shareFirst")}</Link>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  viewerUserId={me?.id}
                  viewerInterested={p.viewerInterested}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <div className="py-3 text-center">
      <Icon className="mx-auto mb-1 size-4 text-muted-foreground" />
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
