import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function ProjectCover({
  slug,
  title,
  coverImageUrl,
  layout,
}: {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  layout: "thumb" | "banner";
}) {
  const href = `/projects/${slug}`;

  if (layout === "thumb") {
    return (
      <Link
        href={href}
        aria-label={coverImageUrl ? undefined : title}
        className="relative block size-[4.5rem] shrink-0 overflow-hidden rounded-md bg-muted sm:size-20"
      >
        {coverImageUrl && (
          <Image
            src={coverImageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="80px"
          />
        )}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-label={coverImageUrl ? undefined : title}
      className={cn(
        "relative block aspect-[16/9] overflow-hidden border-b border-border bg-muted",
        !coverImageUrl && "cover-placeholder-banner",
      )}
    >
      {coverImageUrl && (
        <Image
          src={coverImageUrl}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 640px"
        />
      )}
    </Link>
  );
}
