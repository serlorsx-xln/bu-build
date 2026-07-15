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

export function UserAvatar({ name, src, className, label }: UserAvatarProps) {
  const alt = label ?? name;
  return (
    <Avatar className={cn(className)} title={label}>
      {src ? <AvatarImage src={src} alt={alt} /> : null}
      <AvatarFallback aria-label={label}>{initials(name) || "?"}</AvatarFallback>
    </Avatar>
  );
}
