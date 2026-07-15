import type { ReactNode } from "react";

interface BrowseShellProps {
  title: string;
  subtitle: string;
  beforeFilters?: ReactNode;
  filters?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}

export function BrowseShell({
  title,
  subtitle,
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
          ? "mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_300px]"
          : "mx-auto max-w-6xl"
      }
    >
      <div className="min-w-0">
        <header className="mb-6">
          <h1 className="text-title">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </header>

        {beforeFilters}

        {filters ? <div className="mb-6">{filters}</div> : null}

        {children}
      </div>

      {hasAside ? (
        <aside className="hidden lg:block">
          <div className="sticky top-20">{aside}</div>
        </aside>
      ) : null}
    </div>
  );
}
