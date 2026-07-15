import { permanentRedirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const qs = params.next ? `?next=${encodeURIComponent(params.next)}` : "";
  permanentRedirect(`/${qs}`);
}
