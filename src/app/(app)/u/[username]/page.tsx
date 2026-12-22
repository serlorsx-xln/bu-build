import { notFound } from "next/navigation";
import { PageFrame } from "@/components/page-frame";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowUpRight,
  GraduationCap,
  Pencil,
  CalendarDays,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getProfileByUsername,
  getProfileProjects,
  getCollaborationStats,
} from "@/features/profile/queries";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { formatUserLabel } from "@/lib/user-label";
import { PageBanner } from "@/components/page-banner";
import { RoleLabel } from "@/components/role-label";
import { ProjectCard } from "@/features/projects/components/project-card";
import { attachViewerInterest } from "@/features/projects/viewer-interest";
import { MessageButton } from "@/features/messaging/components/message-button";
import { ReportDialog } from "@/features/moderation/components/report-dialog";
import { splitSkills } from "@/lib/role-label";
import { profileLinkHref } from "@/lib/external-url";
import { env } from "@/lib/env";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const viewer = await getCurrentUser();
  const [profile, t] = await Promise.all([
    getProfileByUsername(username, viewer),
    getTranslations("metadata"),
  ]);
  if (!profile) return { title: t("profileNotFound") };
  return {
    title: formatUserLabel(profile.name, profile.username),
    description:
      profile.headline ??
      t("profileDescription", { name: profile.name, appName: env.appName }),
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const me = await getCurrentUser();
  const profile = await getProfileByUsername(username, me);
  if (!profile) notFound();

  const [projectsRaw, stats, t, settingsT, format] = await Promise.all([
    getProfileProjects(profile.userId, me?.id),
    getCollaborationStats(profile.userId, me?.id),
    getTranslations("profile"),
    getTranslations("settings"),
    getFormatter(),
  ]);
  const projects = await attachViewerInterest(projectsRaw, me?.id);
  const isMe = me?.id === profile.userId;
  const canMessage = !!me?.profile && me.status === "ACTIVE" && !isMe;
  const links = Object.entries((profile.links as Record<string, string> | null) ?? {}).flatMap(
    ([k, v]) => {
      const href = v ? profileLinkHref(k, v) : null;
      return href ? [{ k, v, href }] : [];
    },
  );
  const { roles, other } = splitSkills(profile.skills);
  const school = [profile.major, profile.faculty].filter(Boolean).join(" · ");

  const joined = t("joined", {
    date: format.dateTime(profile.user.createdAt, { month: "short", year: "numeric" }),
  });

  return (
    <PageFrame width="medium">
      {profile.bannerUrl && (
        <PageBanner src={profile.bannerUrl} heightClass="h-36 sm:h-48" />
      )}

      {/* Identity */}
      <header className={profile.bannerUrl ? "relative z-10 -mt-12 px-1 sm:px-2" : "pt-2"}>
        <UserAvatar
          name={profile.name}
          src={profile.avatarUrl}
          label={formatUserLabel(profile.name, profile.username)}
          className="size-20 text-2xl ring-4 ring-background sm:size-24"
        />

        <div className="mt-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <h1 className="break-words text-[1.875rem] font-[650] leading-tight tracking-[-0.032em]">
              {profile.name}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span>@{profile.username}</span>
              {profile.openToCollab && (
                <span className="inline-flex items-center gap-1.5 font-medium text-brand-ink">
                  <span aria-hidden className="size-1.5 rounded-full bg-brand" />
                  {t("openToCollab")}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1.5 pt-1">
            {isMe ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/settings">
                  <Pencil className="size-4" /> {t("editProfile")}
                </Link>
              </Button>
            ) : (
              <>
                {canMessage && <MessageButton targetUserId={profile.userId} size="sm" />}
                {me && <ReportDialog targetType="USER" targetId={profile.userId} />}
              </>
            )}
          </div>
        </div>

        {profile.headline && (
          <p className="mt-4 max-w-[40rem] text-[1.0625rem] leading-relaxed text-foreground/85">
            {profile.headline}
          </p>
        )}

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-muted-foreground">
          {school && (
            <li className="flex items-center gap-1.5">
              <GraduationCap className="size-4 shrink-0" />
              {school}
              {profile.year ? ` · ${t("yearLabel", { year: profile.year })}` : ""}
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <CalendarDays className="size-4 shrink-0" />
            {joined}
          </li>
        </ul>

        {/* A lone post count repeats the Posted section below; only show the
            line once there is collaboration history to report. */}
        {(stats.accepted > 0 || stats.contributions > 0) && (
          <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem]">
            <Stat label={t("projects")} value={stats.projects} />
            {stats.accepted > 0 && <Stat label={t("collaborations")} value={stats.accepted} />}
            {stats.contributions > 0 && (
              <Stat label={t("contributedTo")} value={stats.contributions} />
            )}
          </dl>
        )}
      </header>

      {/* Details, read.cv style: label column + content column */}
      <div className="mt-10 border-t border-border">
        {profile.lookingFor && (
          <Row label={t("lookingFor")} accent>
            <p className="text-[0.9375rem] leading-relaxed">{profile.lookingFor}</p>
          </Row>
        )}

        {profile.bio && (
          <Row label={t("about")}>
            <p className="max-w-[60ch] whitespace-pre-line text-[0.9375rem] leading-relaxed text-foreground/90">
              {profile.bio}
            </p>
          </Row>
        )}

        {(roles.length > 0 || other.length > 0) && (
          <Row label={t("canHelpAs")}>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[0.9375rem]">
              {roles.map((r) => (
                <li key={r} className="font-medium">
                  <RoleLabel role={r} />
                </li>
              ))}
              {other.map((s) => (
                <li key={s} className="text-muted-foreground">
                  {s}
                </li>
              ))}
            </ul>
          </Row>
        )}

        {profile.interests.length > 0 && (
          <Row label={t("interests")}>
            <p className="text-[0.9375rem] text-foreground/90">{profile.interests.join(", ")}</p>
          </Row>
        )}

        {links.length > 0 && (
          <Row label={t("links")}>
            <ul className="space-y-1.5">
              {links.map(({ k, v, href }) => (
                <li key={k}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex max-w-full items-center gap-2 text-[0.9375rem]"
                  >
                    <span className="shrink-0 text-muted-foreground">
                      {settingsT(`linkLabels.${k}` as "linkLabels.website")}
                    </span>
                    <span className="truncate underline decoration-border-strong underline-offset-4 transition-colors group-hover:decoration-foreground">
                      {v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                    </span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" />
                  </a>
                </li>
              ))}
            </ul>
          </Row>
        )}

        <Row label={t("projects")} last>
          {projects.length === 0 ? (
            <div>
              <p className="text-[0.9375rem] text-muted-foreground">
                {isMe ? t("noProjectsOwn") : t("noProjects")}
              </p>
              {isMe && (
                <Button asChild size="sm" className="mt-4">
                  <Link href="/new">{t("shareFirst")}</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="-mt-4 flex flex-col">
              {projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  variant="list"
                  viewerUserId={me?.id}
                  viewerInterested={p.viewerInterested}
                  hideAuthor
                />
              ))}
            </div>
          )}
        </Row>
      </div>
    </PageFrame>
  );
}

function Row({
  label,
  children,
  accent,
  last,
}: {
  label: string;
  children: React.ReactNode;
  accent?: boolean;
  last?: boolean;
}) {
  return (
    <section
      className={`grid gap-2 py-6 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-8 ${last ? "" : "border-b border-border"}`}
    >
      <h2 className="flex items-center gap-1.5 self-start pt-0.5 text-[0.8125rem] font-medium text-muted-foreground">
        {accent && <span aria-hidden className="size-1.5 rounded-full bg-brand" />}
        {label}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-row-reverse items-baseline justify-end gap-1.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold tabular-nums text-foreground">{value}</dd>
    </div>
  );
}
