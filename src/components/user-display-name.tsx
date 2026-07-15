import { cn } from "@/lib/utils";

export function UserDisplayName({
  name,
  username,
  className,
  handleClassName,
}: {
  name: string;
  username: string;
  className?: string;
  handleClassName?: string;
}) {
  return (
    <span className={className}>
      {name}
      <span className={cn("font-normal text-muted-foreground", handleClassName)}>
        {" "}
        (@{username})
      </span>
    </span>
  );
}
