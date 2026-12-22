import "server-only";
import { headers } from "next/headers";
import { clientIpFrom } from "./client-ip";

/** Client IP for rate limiting. See client-ip.ts for the trust rules. */
export async function requestIp(): Promise<string> {
  const h = await headers();
  return clientIpFrom((name) => h.get(name));
}
