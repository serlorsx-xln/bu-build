"use client";

import * as React from "react";
import { useLocale } from "next-intl";

const DIVISIONS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, unit: "second" },
  { amount: 60, unit: "minute" },
  { amount: 24, unit: "hour" },
  { amount: 7, unit: "day" },
  { amount: 4.34524, unit: "week" },
  { amount: 12, unit: "month" },
  { amount: Number.POSITIVE_INFINITY, unit: "year" },
];

function relativeParts(date: Date): { value: number; unit: Intl.RelativeTimeFormatUnit } {
  let duration = (date.getTime() - Date.now()) / 1000;
  for (const division of DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return { value: Math.round(duration), unit: division.unit };
    }
    duration /= division.amount;
  }
  return { value: Math.round(duration), unit: "year" };
}

export function TimeAgo({
  date,
  className,
}: {
  date: Date | string;
  className?: string;
}) {
  const locale = useLocale();
  const d = React.useMemo(
    () => (typeof date === "string" ? new Date(date) : date),
    [date],
  );

  const text = React.useMemo(() => {
    const { value, unit } = relativeParts(d);
    const rtf = new Intl.RelativeTimeFormat(locale, {
      numeric: "auto",
      style: "narrow",
    });
    return rtf.format(value, unit);
  }, [d, locale]);

  return (
    <time dateTime={d.toISOString()} className={className} suppressHydrationWarning>
      {text}
    </time>
  );
}
