type AdminUserT = (key: string) => string;

export function adminRoleLabel(t: AdminUserT, role: string): string {
  switch (role) {
    case "ADMIN":
      return t("roleAdmin");
    case "MODERATOR":
      return t("roleModerator");
    case "GUEST":
      return t("roleGuest");
    default:
      return t("roleStudent");
  }
}

export function adminStatusLabel(t: AdminUserT, status: string): string {
  switch (status) {
    case "ACTIVE":
      return t("statusActive");
    case "SUSPENDED":
      return t("statusSuspended");
    default:
      return t("statusBanned");
  }
}
