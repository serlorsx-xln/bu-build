import { AppImage } from "@/components/app-image";
import { cn } from "@/lib/utils";

/** Space icon, or its initial on the shared neutral placeholder. */
export function SpaceIcon({
  name,
  iconUrl,
  className,
}: {
  name: string;
  iconUrl: string | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-placeholder relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl text-lg font-semibold text-muted-foreground",
        className,
      )}
    >
      {iconUrl ? (
        <AppImage src={iconUrl} alt="" fill className="object-cover" />
      ) : (
        name.trim().charAt(0).toUpperCase()
      )}
    </div>
  );
}
