import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

/** Legacy shortcut — authors land on project hub. */
export default async function MePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (!user.profile) redirect("/onboarding");
  redirect("/my-projects");
}
