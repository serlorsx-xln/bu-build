import type { ReactNode } from "react";
import { PageHeader } from "@/components/page-header";

interface BrowseShellProps {
  title: string;
  subtitle?: string;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  beforeFilters?: ReactNode;
  filters?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}

export function BrowseShell({
  title,
  subtitle,
  eyebrow,
  actions,
  beforeFilters,
  filters,
  aside,
  children,
}: BrowseShellProps) {
  const hasAside = Boolean(aside);

  return (
    <div
      className={
        hasAside
          ? "mx-auto grid w-full min-w-0 max-w-[72rem] flex-1 gap-10 xl:grid-cols-[minmax(0,1fr)_18.5rem]"
          : "mx-auto flex w-full min-w-0 max-w-[72rem] flex-1 flex-col"
      }
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <PageHeader eyebrow={eyebrow} title={title} description={subtitle} actions={actions} />

        {beforeFilters ? <div className="shrink-0">{beforeFilters}</div> : null}

        {filters ? (
          <div className="sticky top-[var(--app-topbar-height)] z-20 -mx-4 mb-2 shrink-0 bg-background/92 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:mb-2 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
            {filters}
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>

      {hasAside ? (
        <aside className="hidden xl:block">
          <div className="sticky top-[calc(var(--app-topbar-height)+2rem)]">{aside}</div>
        </aside>
      ) : null}
    </div>
  );
}
