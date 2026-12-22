import {
  Bell,
  Compass,
  FolderKanban,
  Home,
  Inbox,
  MessageSquare,
  UsersRound,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  // Translation key under the `nav` namespace.
  key: string;
  href: string;
  icon: LucideIcon;
}

export interface NavGroup {
  // Translation key under `nav.groups`.
  key: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    key: "explore",
    items: [
      { key: "feed", href: "/feed", icon: Home },
      { key: "discover", href: "/discover", icon: Compass },
      { key: "people", href: "/people", icon: UsersRound },
      { key: "spaces", href: "/spaces", icon: LayoutGrid },
    ],
  },
  {
    key: "you",
    items: [
      { key: "myProjects", href: "/my-projects", icon: FolderKanban },
      { key: "requests", href: "/requests", icon: Inbox },
      { key: "messages", href: "/messages", icon: MessageSquare },
      { key: "notifications", href: "/notifications", icon: Bell },
    ],
  },
];

export const MOBILE_TAB_NAV: NavItem[] = [
  { key: "feed", href: "/feed", icon: Home },
  { key: "people", href: "/people", icon: UsersRound },
  { key: "messages", href: "/messages", icon: MessageSquare },
];

/** Nav routes hidden for guests (sign-in required). */
export const GUEST_HIDDEN_NAV = [
  "/messages",
  "/notifications",
  "/my-projects",
  "/requests",
];
