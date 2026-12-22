import { AppImage } from "@/components/app-image";
import { cn } from "@/lib/utils";

/** Cover/banner strip. Keep at z-0; pair with `relative z-10` on content below. */
export function PageBanner({
  src,
  alt = "",
  className,
  heightClass = "h-32 sm:h-40",
  hue,
}: {
  src?: string | null;
  alt?: string;
  className?: string;
  heightClass?: string;
  /** Hue for the solid poster fallback when there is no image. */
  hue?: number;
}) {
  return (
    <div
      className={cn(
        "relative isolate shrink-0 overflow-hidden rounded-2xl border border-border bg-muted/40",
        !src && hue !== undefined && "cover-poster border-transparent",
        heightClass,
        className,
      )}
      style={
        !src && hue !== undefined
          ? ({ "--poster-l": 0.46, "--poster-c": 0.11, "--poster-h": hue } as React.CSSProperties)
          : undefined
      }
    >
      {src && (
        <AppImage
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 900px"
        />
      )}
    </div>
  );
}
