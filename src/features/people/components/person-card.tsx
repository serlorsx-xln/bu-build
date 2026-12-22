import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { UserAvatar } from "@/components/user-avatar";
import { RoleLabel } from "@/components/role-label";
import { MessageButton } from "@/features/messaging/components/message-button";
import { rolesForSkills } from "@/lib/role-label";
import type { OpenPerson } from "@/features/discovery/queries";

export async function PersonCard({
  person,
  canMessage,
}: {
  person: OpenPerson;
  canMessage: boolean;
}) {
  const t = await getTranslations("people");
  const roles = rolesForSkills(person.skills).slice(0, 3);
  const otherSkills = person.skills
    .filter((s) => !rolesForSkills([s]).some((r) => r === s))
    .slice(0, 3);
  const meta = [person.major, person.year ? t("year", { year: person.year }) : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="group relative flex gap-4 px-4 py-5 transition-colors hover:bg-foreground/[0.02] sm:px-5">
      <UserAvatar name={person.name} src={person.avatarUrl} className="size-12 text-sm" />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <h3 className="text-[0.9688rem] font-semibold tracking-[-0.012em]">
            <Link
              href={`/u/${person.username}`}
              className="outline-none after:absolute after:inset-0 focus-visible:underline"
            >
              {person.name}
            </Link>
          </h3>
          <span className="min-w-0 text-xs text-muted-foreground">
            @{person.username}
            {meta ? ` · ${meta}` : ""}
          </span>
        </div>
        {person.headline && (
          <p className="mt-0.5 line-clamp-2 text-sm text-foreground/80 sm:line-clamp-1">{person.headline}</p>
        )}

        {person.lookingFor && (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed">
            <span className="text-muted-foreground">{t("lookingFor")} </span>
            {person.lookingFor}
          </p>
        )}

        {(roles.length > 0 || otherSkills.length > 0) && (
          <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[0.8125rem]">
            {roles.map((r) => (
              <li key={r} className="font-medium text-foreground">
                <RoleLabel role={r} />
              </li>
            ))}
            {otherSkills.map((s) => (
              <li key={s} className="text-muted-foreground">
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>

      {canMessage && (
        <div className="relative z-10 shrink-0">
          <MessageButton
            targetUserId={person.userId}
            label={t("message")}
            variant="outline"
            size="icon-sm"
            iconOnly
          />
        </div>
      )}
    </article>
  );
}
