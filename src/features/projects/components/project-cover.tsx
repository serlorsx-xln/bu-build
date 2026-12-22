import Link from "next/link";
import { AppImage } from "@/components/app-image";
import { CategoryIcon } from "@/components/category-icon";
import { cn } from "@/lib/utils";

/**
 * Placeholder for a project without an image: one neutral surface with a
 * quiet category glyph. The same grey for every category, so the real photos
 * are the only colour on a board.
 */
function CoverPlaceholder({
  categorySlug,
  className,
}: {
  categorySlug?: string | null;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("bg-placeholder @container absolute inset-0 flex items-center justify-center text-muted-foreground", className)}
    >
      <CategoryIcon slug={categorySlug} strokeWidth={1.5} className="size-[clamp(1.25rem,13cqw,2.5rem)]" />
    </span>
  );
}

export function ProjectCover({
  slug,
  title,
  coverImageUrl,
  categorySlug,
  layout,
  className,
  tabIndex,
  linked = true,
}: {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  categorySlug?: string | null;
  layout: "thumb" | "banner";
  className?: string;
  tabIndex?: number;
  /** false when the cover already sits inside a link (avoids nested <a>). */
  linked?: boolean;
}) {
  const href = `/projects/${slug}`;

  if (layout === "thumb") {
    const thumbClass = cn(
      "relative block size-14 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-16",
      coverImageUrl && "ring-1 ring-inset ring-black/5 dark:ring-white/10",
      className,
    );
    const media = coverImageUrl ? (
      <AppImage src={coverImageUrl} alt="" fill className="object-cover" />
    ) : (
      <CoverPlaceholder categorySlug={categorySlug} />
    );
    if (!linked) {
      return (
        <span aria-hidden className={thumbClass}>
          {media}
        </span>
      );
    }
    return (
      <Link href={href} aria-label={title} tabIndex={tabIndex} className={thumbClass}>
        {media}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-label={title}
      tabIndex={tabIndex}
      className={cn("relative block aspect-[16/10] overflow-hidden bg-muted", className)}
    >
      {coverImageUrl ? (
        <AppImage
          src={coverImageUrl}
          alt=""
          fill
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
        />
      ) : (
        <CoverPlaceholder categorySlug={categorySlug} />
      )}
    </Link>
  );
}
