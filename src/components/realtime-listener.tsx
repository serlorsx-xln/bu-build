"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

export function RealtimeListener() {
  const router = useRouter();
  const t = useTranslations("notificationMessages");

  React.useEffect(() => {
    let es: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | null = null;
    let poll: ReturnType<typeof setInterval> | null = null;
    let closed = false;

    function refreshBadges() {
      window.dispatchEvent(new CustomEvent("bu:realtime-refresh"));
    }

    function startPolling() {
      if (poll) return;
      poll = setInterval(refreshBadges, 30_000);
    }

    function stopPolling() {
      if (poll) {
        clearInterval(poll);
        poll = null;
      }
    }

    function connect() {
      if (closed) return;
      try {
        es = new EventSource("/api/realtime");
      } catch {
        startPolling();
        return;
      }

      es.addEventListener("open", () => stopPolling());

      es.addEventListener("notification", (e) => {
        try {
          const data = JSON.parse((e as MessageEvent).data) as {
            title?: string;
            body?: string;
            url?: string;
          };
          toast(data.title ?? t("newTitle"), {
            description: data.body ?? undefined,
            action: data.url
              ? { label: t("view"), onClick: () => router.push(data.url!) }
              : undefined,
          });
        } catch {
          /* ignore */
        }
        refreshBadges();
      });

      es.addEventListener("message", () => {
        toast(t("newMessage", { name: t("someone") }), {
          action: {
            label: t("view"),
            onClick: () => router.push("/messages"),
          },
        });
        window.dispatchEvent(new CustomEvent("bu:new-message"));
        refreshBadges();
      });

      es.onerror = () => {
        es?.close();
        startPolling();
        if (!closed) {
          retry = setTimeout(connect, 5000);
        }
      };
    }

    connect();
    return () => {
      closed = true;
      stopPolling();
      if (retry) clearTimeout(retry);
      es?.close();
    };
  }, [router, t]);

  return null;
}
