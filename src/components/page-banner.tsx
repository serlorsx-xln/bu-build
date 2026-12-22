import { AppImage } from "@/components/app-image";
import { cn } from "@/lib/utils";

/** Cover/banner strip. Keep at z-0; pair with `relative z-10` on content below. */
export function PageBanner({ src, heightClass }: { src: string; heightClass: string }) {
  return (
    <div
      className={cn(
        "relative isolate shrink-0 overflow-hidden rounded-2xl bg-placeholder",
        heightClass,
      )}
    >
      <AppImage src={src} alt="" fill className="object-cover" />
    </div>
  );
}
