import Link from "next/link";
import { AppImage } from "@/components/app-image";
import { CategoryIcon } from "@/components/category-icon";
import { posterStyle } from "@/lib/category-hue";
import { cn } from "@/lib/utils";

/**
 * Quiet cover shown when a project has no image: a paper tint per category
 * with the category glyph. No text, because every place that shows a cover
 * already prints the title next to it.
 */
export function PosterCover({
  categorySlug,
  categoryLabel,
  size = "banner",
  className,
}: {
  categorySlug?: string | null;
  categoryLabel?: string | null;
  size?: "thumb" | "banner";
  className?: string;
}) {
  if (size === "thumb") {
    return (
      <span
        aria-hidden
        className={cn("cover-poster @container absolute inset-0 flex items-center justify-center", className)}
        style={posterStyle(categorySlug)}
      >
        <CategoryIcon slug={categorySlug} className="size-[40cqw]" strokeWidth={1.6} />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={cn("cover-poster @container absolute inset-0", className)}
      style={posterStyle(categorySlug)}
    >
      {categoryLabel && (
        <span className="absolute left-[5.5cqw] top-[5cqw] text-[max(0.6875rem,3.2cqw)] font-medium opacity-90">
          {categoryLabel}
        </span>
      )}
      <CategoryIcon
        slug={categorySlug}
        strokeWidth={1.25}
        className="absolute bottom-[6cqw] right-[5.5cqw] size-[16cqw] opacity-80"
      />
    </span>
  );
}

export function ProjectCover({
  slug,
  title,
  coverImageUrl,
  categorySlug,
  categoryLabel,
  layout,
  className,
  tabIndex,
  linked = true,
}: {
  slug: string;
  title: string;
  coverImageUrl: string | null;
  categorySlug?: string | null;
  categoryLabel?: string | null;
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
      <AppImage src={coverImageUrl} alt="" fill className="object-cover" sizes="64px" />
    ) : (
      <PosterCover categorySlug={categorySlug} size="thumb" />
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
          sizes="(max-width: 768px) 100vw, 480px"
        />
      ) : (
        <PosterCover
          categorySlug={categorySlug}
          categoryLabel={categoryLabel}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.025]"
        />
      )}
    </Link>
  );
}
