import {
  Compass,
  FolderKanban,
  Home,
  Inbox,
  MessageSquare,
  Bell,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  // Translation key under the `nav` namespace.
  key: string;
  href: string;
  icon: LucideIcon;
}

export const PRIMARY_NAV: NavItem[] = [
  { key: "feed", href: "/feed", icon: Home },
  { key: "discover", href: "/discover", icon: Compass },
  { key: "myProjects", href: "/my-projects", icon: FolderKanban },
  { key: "requests", href: "/requests", icon: Inbox },
  { key: "spaces", href: "/spaces", icon: Users },
  { key: "messages", href: "/messages", icon: MessageSquare },
  { key: "notifications", href: "/notifications", icon: Bell },
];

export const MOBILE_TAB_NAV: NavItem[] = [
  { key: "feed", href: "/feed", icon: Home },
  { key: "discover", href: "/discover", icon: Compass },
  { key: "requests", href: "/requests", icon: Inbox },
];

/** Nav routes hidden for guests (sign-in required). */
export const GUEST_HIDDEN_NAV = [
  "/messages",
  "/notifications",
  "/my-projects",
  "/requests",
];
