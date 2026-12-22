import { cn } from "@/lib/utils";

/**
 * Plain img for URL sources. The Next optimizer is skipped on purpose: it can
 * pick up AppleDouble `._*` sidecars when the project lives on an exFAT volume.
 */
export function AppImage({
  src,
  alt,
  fill,
  width,
  height,
  className,
}: {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      className={cn(fill && "absolute inset-0 size-full max-w-none", className)}
    />
  );
}
