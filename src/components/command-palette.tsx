"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useThemeTransition } from "@/hooks/use-theme-transition";
import { Command } from "cmdk";
import {
  Bell,
  Compass,
  Home,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CATEGORIES } from "@/lib/constants";
import { categoryIconFor } from "@/components/category-icon";
import { useUIStore } from "@/stores/ui";

export function CommandPalette() {
  const router = useRouter();
  const { toggleTheme } = useThemeTransition();
  const t = useTranslations("command");
  const nav = useTranslations("nav");
  const tcat = useTranslations("categories");
  const { commandOpen, setCommandOpen, toggleCommand } = useUIStore();
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleCommand();
        return;
      }
      if (typing) return;
      if (e.key === "/") {
        e.preventDefault();
        setCommandOpen(true);
      } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        router.push("/new");
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [toggleCommand, setCommandOpen, router]);

  const go = (href: string) => {
    setCommandOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="overflow-hidden p-0 max-w-xl top-[18%] translate-y-0 gap-0">
        <DialogTitle className="sr-only">{t("placeholder")}</DialogTitle>
        <Command className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground">
          <div className="flex items-center gap-2 border-b border-border px-4">
            <Search className="size-4 text-muted-foreground" />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder={t("placeholder")}
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim()) {
                  go(`/search?q=${encodeURIComponent(query.trim())}`);
                }
              }}
            />
            <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-caption text-muted-foreground sm:inline">
              ESC
            </kbd>
          </div>
          <Command.List className="max-h-[60vh] overflow-y-auto p-1.5">
            <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
              {t("empty")}
            </Command.Empty>

            <Command.Group heading={t("navigation")}>
              <Item onSelect={() => go("/feed")} icon={Home} label={nav("feed")} />
              <Item onSelect={() => go("/discover")} icon={Compass} label={nav("discover")} />
              <Item onSelect={() => go("/spaces")} icon={Users} label={nav("spaces")} />
              <Item onSelect={() => go("/messages")} icon={MessageSquare} label={nav("messages")} />
              <Item onSelect={() => go("/notifications")} icon={Bell} label={nav("notifications")} />
            </Command.Group>

            <Command.Group heading={t("actions")}>
              <Item
                onSelect={() => go("/new")}
                icon={Plus}
                label={t("createProject")}
                shortcut="N"
              />
              <Item onSelect={() => go("/settings")} icon={Settings} label={nav("settings")} />
              <Item
                onSelect={() => {
                  toggleTheme();
                  setCommandOpen(false);
                }}
                icon={Moon}
                label={t("toggleTheme")}
              />
            </Command.Group>

            <Command.Group heading={t("categories")}>
              {CATEGORIES.map((c) => (
                <Item
                  key={c.slug}
                  onSelect={() => go(`/discover?category=${c.slug}`)}
                  icon={categoryIconFor(c.slug)}
                  label={tcat(c.slug)}
                />
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function Item({
  onSelect,
  icon: Icon,
  label,
  shortcut,
}: {
  onSelect: () => void;
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  shortcut?: string;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-sm aria-selected:bg-accent aria-selected:text-accent-foreground"
    >
      {Icon && <Icon className="size-4 text-muted-foreground" />}
      <span>{label}</span>
      {shortcut && (
        <kbd className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 text-caption text-muted-foreground">
          {shortcut}
        </kbd>
      )}
    </Command.Item>
  );
}

export function CommandTrigger() {
  const { setCommandOpen } = useUIStore();
  const t = useTranslations("common");
  return (
    <button
      type="button"
      aria-label={t("searchPlaceholder")}
      onClick={() => setCommandOpen(true)}
      className="group flex h-9 w-full max-w-sm items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-accent/60"
    >
      <Search className="size-4" />
      <span className="hidden sm:inline">{t("search")}</span>
      <kbd className="ml-auto hidden items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-caption sm:flex">
        ⌘K
      </kbd>
    </button>
  );
}
