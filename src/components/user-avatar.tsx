import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  src?: string | null;
  className?: string;
  /** Accessible label when avatar is the only representation (e.g. member stack). */
  label?: string;
}

/** Stable hue per name; fallbacks only carry a faint warm/cool cast, not a rainbow. */
export function hueFor(name: string) {
  // FNV-1a: spreads similar names across the palette far better than *31.
  let h = 0x811c9dc5;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  // Eight hues roughly 45 degrees apart so neighbours never look alike.
  const palette = [25, 70, 140, 185, 230, 265, 300, 340];
  return palette[h % palette.length];
}

export function UserAvatar({ name, src, className, label }: UserAvatarProps) {
  const alt = label ?? name;
  return (
    <Avatar className={cn("@container", className)} title={label}>
      {src ? <AvatarImage src={src} alt={alt} /> : null}
      <AvatarFallback
        aria-label={label}
        className="bg-[oklch(0.93_0.014_var(--avatar-hue))] text-[max(0.5rem,36cqw)] font-medium tracking-normal text-[oklch(0.38_0.025_var(--avatar-hue))] ring-1 ring-inset ring-black/[0.04] dark:bg-[oklch(0.3_0.014_var(--avatar-hue))] dark:text-[oklch(0.86_0.02_var(--avatar-hue))] dark:ring-white/[0.06]"
        style={{ "--avatar-hue": hueFor(name) } as React.CSSProperties}
      >
        {initials(name) || "?"}
      </AvatarFallback>
    </Avatar>
  );
}
