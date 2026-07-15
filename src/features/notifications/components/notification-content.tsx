"use client";

import { useTranslations } from "next-intl";
import { UserDisplayName } from "@/components/user-display-name";
import {
  ACTOR_PREFIX_KEYS,
  resolveNotificationI18nKey,
  type NotificationI18nData,
} from "../notification-i18n-keys";

export function NotificationContent({
  data,
  actor,
}: {
  data?: NotificationI18nData | null;
  actor?: { name: string; username: string } | null;
}) {
  const t = useTranslations("notificationMessages");

  const i18nKey = data?.i18nKey
    ? resolveNotificationI18nKey(data.i18nKey)
    : null;

  if (!i18nKey) {
    return t("newTitle");
  }

  const message = t(i18nKey, data?.params ?? {});
  if (actor && ACTOR_PREFIX_KEYS.has(i18nKey)) {
    return (
      <>
        <UserDisplayName
          name={actor.name}
          username={actor.username}
          className="font-medium"
        />{" "}
        {message}
      </>
    );
  }
  return message;
}
