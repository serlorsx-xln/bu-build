"use client";

import * as React from "react";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { ProjectCard, type FeedProjectItem } from "./project-card";
import { fadeUp, staggerContainer } from "@/lib/motion";

interface FeedResponse {
  items: FeedProjectItem[];
  nextCursor: string | null;
}

interface FeedListProps {
  query: Record<string, string | undefined>;
  initial: FeedResponse;
  variant?: "list" | "grid";
  viewerUserId?: string;
}

function hasActiveFilters(query: Record<string, string | undefined>) {
  return Boolean(
    query.category ||
      query.tag ||
      query.q ||
      (query.sort && query.sort !== "trending"),
  );
}

export function FeedList({
  query,
  initial,
  variant = "list",
  viewerUserId,
}: FeedListProps) {
  const t = useTranslations("feed");
  const common = useTranslations("common");
  const errors = useTranslations("errors");
  const queryString = React.useMemo(() => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) p.set(k, v);
    return p.toString();
  }, [query]);

  const initialQueryRef = React.useRef(queryString);
  const animateList = queryString === initialQueryRef.current;

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetching, isError, refetch } =
    useInfiniteQuery({
      queryKey: ["feed", queryString],
      initialPageParam: undefined as string | undefined,
      queryFn: async ({ pageParam }) => {
        const p = new URLSearchParams(queryString);
        if (pageParam) p.set("cursor", pageParam);
        const res = await fetch(`/api/feed?${p.toString()}`);
        if (!res.ok) throw new Error("Feed fetch failed");
        return (await res.json()) as FeedResponse;
      },
      getNextPageParam: (last) => last.nextCursor ?? undefined,
      initialData: { pages: [initial], pageParams: [undefined] },
    });

  const items = React.useMemo(() => {
    const seen = new Set<string>();
    const unique: FeedProjectItem[] = [];
    for (const item of data?.pages.flatMap((p) => p.items) ?? []) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      unique.push(item);
    }
    return unique;
  }, [data]);
  const filtered = hasActiveFilters(query);
  const isRefetching =
    isFetching && !isFetchingNextPage && queryString !== initialQueryRef.current;

  const sentinel = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isError) {
    return (
      <EmptyState
        title={errors("genericTitle")}
        description={errors("genericBody")}
        action={
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {common("tryAgain")}
          </Button>
        }
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={filtered ? t("emptyFilteredTitle") : t("emptyTitle")}
        description={filtered ? t("emptyFilteredBody") : t("emptyBody")}
        action={
          filtered ? (
            <Button asChild variant="outline" size="sm">
              <Link href={variant === "list" ? "/feed" : "/discover"}>
                {t("clearFilters")}
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link href="/new">{t("emptyAction")}</Link>
            </Button>
          )
        }
      />
    );
  }

  const listContent = items.map((p) => (
    <ProjectCard
      key={p.id}
      project={p}
      variant={variant}
      viewerUserId={viewerUserId}
      viewerInterested={p.viewerInterested}
    />
  ));

  return (
    <div className="relative" data-testid="feed-list">
      {isRefetching && (
        <div className="absolute inset-x-0 top-0 z-10 flex justify-center py-3">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      )}
      <div className={isRefetching ? "pointer-events-none opacity-60" : undefined}>
      {variant === "list" ? (
        animateList ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="flex flex-col"
          >
            {items.map((p) => (
              <motion.div key={p.id} variants={fadeUp}>
                <ProjectCard
                  project={p}
                  variant="list"
                  viewerUserId={viewerUserId}
                  viewerInterested={p.viewerInterested}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="flex flex-col">{listContent}</div>
        )
      ) : animateList ? (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {items.map((p) => (
            <motion.div key={p.id} variants={fadeUp}>
              <ProjectCard
                project={p}
                variant="grid"
                viewerUserId={viewerUserId}
                viewerInterested={p.viewerInterested}
              />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{listContent}</div>
      )}

      <div ref={sentinel} className="h-10" />
      {isFetchingNextPage && (
        <div className="flex justify-center py-6">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      )}
      {!hasNextPage && items.length > 6 && (
        <p className="mt-6 border-t border-border pb-2 pt-5 text-[0.8125rem] text-muted-foreground">
          {t("endOfFeed")}
        </p>
      )}
      {hasNextPage && !isFetchingNextPage && (
        <div className="flex justify-center py-6">
          <Button variant="outline" onClick={() => fetchNextPage()}>
            {common("loadMore")}
          </Button>
        </div>
      )}
      </div>
    </div>
  );
}
