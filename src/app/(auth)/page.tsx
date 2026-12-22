import * as React from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { env } from "@/lib/env";
import { AuthForm } from "@/features/auth/components/auth-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("loginTitle") };
}

export default function EntryPage() {
  return (
    <React.Suspense>
      <AuthForm
        domain={env.allowedEmailDomain}
        domainHint={env.campusEmailHint}
      />
    </React.Suspense>
  );
}
