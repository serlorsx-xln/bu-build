import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, initials } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  src?: string | null;
  className?: string;
  /** Accessible label when avatar is the only representation (e.g. member stack). */
  label?: string;
}

export function UserAvatar({ name, src, className, label }: UserAvatarProps) {
  const alt = label ?? name;
  return (
    <Avatar className={cn("@container", className)} title={label}>
      {src ? <AvatarImage src={src} alt={alt} /> : null}
      <AvatarFallback
        aria-label={label}
        className="bg-placeholder text-[max(0.5rem,36cqw)] font-medium tracking-normal text-muted-foreground ring-0"
      >
        {initials(name) || "?"}
      </AvatarFallback>
    </Avatar>
  );
}
