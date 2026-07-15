"use client";

import * as React from "react";
import en from "../../messages/en.json";
import th from "../../messages/th.json";
import zh from "../../messages/zh.json";
import ja from "../../messages/ja.json";
import "./globals.css";

type ErrorCopy = typeof en.errors;

const MESSAGES: Record<string, { errors: ErrorCopy }> = {
  en,
  th: th as unknown as typeof en,
  zh: zh as unknown as typeof en,
  ja: ja as unknown as typeof en,
};

function localeFromCookie(): string {
  if (typeof document === "undefined") return "en";
  const match = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]+)/);
  return match?.[1] ?? "en";
}

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [locale, setLocale] = React.useState("en");

  React.useEffect(() => {
    setLocale(localeFromCookie());
  }, []);

  const t = (MESSAGES[locale] ?? en).errors;

  return (
    <html lang={locale}>
      <body className="global-error-root">
        <div className="global-error-panel">
          <h1 className="global-error-title">{t.genericTitle}</h1>
          <p className="global-error-body">{t.genericBody}</p>
          <button type="button" onClick={reset} className="global-error-button">
            {t.reload}
          </button>
        </div>
      </body>
    </html>
  );
}
