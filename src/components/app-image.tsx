import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

/**
 * String URLs render as a plain img so the Next optimizer cannot pick
 * AppleDouble `._*` sidecars from this exFAT volume.
 */
export function AppImage({
  src,
  alt = "",
  fill,
  width,
  height,
  className,
  style,
}: ImageProps) {
  if (typeof src === "string") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={fill ? undefined : typeof width === "number" ? width : undefined}
        height={fill ? undefined : typeof height === "number" ? height : undefined}
        className={cn(fill && "absolute inset-0 size-full max-w-none", className)}
        style={style}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={width}
      height={height}
      className={className}
      style={style}
    />
  );
}
