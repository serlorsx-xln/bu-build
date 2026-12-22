import {
  Code,
  Rocket,
  TrendingUp,
  PenTool,
  Clapperboard,
  Music,
  UtensilsCrossed,
  Gamepad2,
  CalendarDays,
  FlaskConical,
  Palette,
  Shapes,
  type LucideIcon,
} from "lucide-react";
import { CATEGORY_BY_SLUG, type CategorySlug } from "@/lib/constants";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  Code,
  Rocket,
  TrendingUp,
  PenTool,
  Clapperboard,
  Music,
  UtensilsCrossed,
  Gamepad2,
  CalendarDays,
  FlaskConical,
  Palette,
  Shapes,
};

export function categoryIconFor(slug?: string | null): LucideIcon {
  if (!slug) return Shapes;
  const name = CATEGORY_BY_SLUG[slug as CategorySlug]?.icon;
  return (name && ICONS[name]) || Shapes;
}

export function CategoryIcon({
  slug,
  className,
  strokeWidth,
}: {
  slug?: string | null;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = categoryIconFor(slug);
  return <Icon className={cn("size-3.5", className)} strokeWidth={strokeWidth} aria-hidden />;
}
