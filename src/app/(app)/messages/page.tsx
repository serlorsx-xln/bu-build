import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { startConversationAction } from "@/features/messaging/actions";
import { SelectConversationPlaceholder } from "@/features/messaging/components/messages-shell";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("messagesTitle") };
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string; error?: string }>;
}) {
  await pageRequireVerifiedStudent();
  const { to } = await searchParams;

  if (to) {
    const res = await startConversationAction(to);
    if (res.ok) redirect(`/messages/${res.data.conversationId}`);
    redirect("/messages?error=conversationFailed");
  }

  return <SelectConversationPlaceholder />;
}
