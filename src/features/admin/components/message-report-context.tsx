import { getTranslations } from "next-intl/server";
import { getMessageReportContext } from "@/features/admin/queries";
import { UserDisplayName } from "@/components/user-display-name";

export async function MessageReportContext({ messageId }: { messageId: string }) {
  const ctx = await getMessageReportContext(messageId);
  const t = await getTranslations("admin.report");
  if (!ctx) return null;

  return (
    <div className="mt-3 space-y-2 rounded-xl border border-border/60 bg-muted/20 p-3">
      <p className="text-xs font-medium text-muted-foreground">{t("messageContext")}</p>
      {ctx.context.map((m) => (
        <div key={m.id} className="text-sm">
          <span className="font-medium">
            {m.sender.profile ? (
              <UserDisplayName
                name={m.sender.profile.name}
                username={m.sender.profile.username}
              />
            ) : (
              "-"
            )}
            :{" "}
          </span>
          <span className={m.id === messageId ? "text-foreground" : "text-muted-foreground"}>
            {m.body}
          </span>
        </div>
      ))}
    </div>
  );
}
