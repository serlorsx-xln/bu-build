import Image from "next/image";
import { cn } from "@/lib/utils";

/** Cover/banner strip — keep at z-0; pair with `relative z-10` on content below. */
export function PageBanner({
  src,
  alt = "",
  className,
  heightClass = "h-32 sm:h-40",
}: {
  src?: string | null;
  alt?: string;
  className?: string;
  heightClass?: string;
}) {
  return (
    <div
      className={cn(
        "relative z-0 overflow-hidden rounded-lg bg-muted/40",
        heightClass,
        className,
      )}
    >
      {src && (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes="900px"
        />
      )}
    </div>
  );
}
