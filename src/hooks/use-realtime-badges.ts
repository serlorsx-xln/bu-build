"use client";

import * as React from "react";

export type BadgeCounts = {
  pendingRequests: number;
  unreadNotifications: number;
  unreadMessages: number;
};

export function useRealtimeBadges(initial: BadgeCounts) {
  const { pendingRequests, unreadNotifications, unreadMessages } = initial;
  const [counts, setCounts] = React.useState(initial);

  React.useEffect(() => {
    setCounts({ pendingRequests, unreadNotifications, unreadMessages });
  }, [pendingRequests, unreadNotifications, unreadMessages]);

  React.useEffect(() => {
    async function refresh() {
      try {
        const res = await fetch("/api/badges");
        if (!res.ok) return;
        const data = (await res.json()) as BadgeCounts;
        setCounts(data);
      } catch {
        /* ignore */
      }
    }

    window.addEventListener("bu:realtime-refresh", refresh);
    return () => window.removeEventListener("bu:realtime-refresh", refresh);
  }, []);

  return counts;
}
