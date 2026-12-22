"use client";

import * as React from "react";

export function PwaRegister() {
  React.useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // Dev chunk URLs are not content-hashed. A registered worker that
    // cache-firsts /_next/static will hydrate with stale JS against new HTML.
    if (process.env.NODE_ENV !== "production") {
      void navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const reg of regs) void reg.unregister();
      });
      void caches.keys().then((keys) =>
        Promise.all(keys.map((key) => caches.delete(key))),
      );
      return;
    }

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      /* optional - ignore registration failures */
    });
  }, []);

  return null;
}
