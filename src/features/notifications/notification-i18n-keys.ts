/** i18n keys stored in notification.data — message half only (no actor name). */
const NOTIFICATION_I18N_KEYS = [
  "sharedProjectMatch",
  "sharedProjectMatchNoRoles",
  "engagementFirstView",
  "engagementFirstInterest",
  "engagementFirstRequest",
  "engagementViews10",
  "interestIn",
  "collabInterested",
  "collabJoin",
  "collabOfferHelp",
  "collabCollaborate",
  "requestAccepted",
  "requestDeclined",
  "commentedOn",
  "repliedToComment",
  "sentMessage",
  "spaceInvite",
] as const;

export type NotificationI18nKey = (typeof NOTIFICATION_I18N_KEYS)[number];

/** Keys rendered as: UserDisplayName + message */
export const ACTOR_PREFIX_KEYS = new Set<NotificationI18nKey>([
  "interestIn",
  "collabInterested",
  "collabJoin",
  "collabOfferHelp",
  "collabCollaborate",
  "commentedOn",
  "repliedToComment",
  "sentMessage",
  "spaceInvite",
  "sharedProjectMatch",
  "sharedProjectMatchNoRoles",
]);

export function resolveNotificationI18nKey(
  key: string,
): NotificationI18nKey | null {
  if ((NOTIFICATION_I18N_KEYS as readonly string[]).includes(key)) {
    return key as NotificationI18nKey;
  }
  return null;
}

export interface NotificationI18nData {
  i18nKey?: string;
  params?: Record<string, string>;
  milestone?: string;
  projectId?: string;
}
