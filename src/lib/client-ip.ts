/**
 * Resolve the client IP for rate limiting.
 *
 * Production runs Cloudflare -> Coolify proxy -> app, and the origin can also
 * be reached directly. The proxy reports the connecting peer in `x-real-ip`
 * (or as the last `x-forwarded-for` hop). `cf-connecting-ip` is only trusted
 * when that peer is a Cloudflare edge; otherwise anyone hitting the origin
 * could send a fake one and rotate it to dodge rate limits.
 *
 * Source: https://www.cloudflare.com/ips/ (fetched 2026-12-22).
 */
const CLOUDFLARE_V4 = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
];

const CLOUDFLARE_V6 = [
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32",
];

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n;
}

function inV4Cidr(ip: string, cidr: string): boolean {
  const [base, bitsStr] = cidr.split("/");
  const a = ipv4ToInt(ip);
  const b = ipv4ToInt(base);
  if (a === null || b === null) return false;
  const bits = Number(bitsStr);
  const size = 2 ** (32 - bits);
  return Math.floor(a / size) === Math.floor(b / size);
}

/** Expand an IPv6 address into 8 numeric hextets. */
function ipv6Hextets(ip: string): number[] | null {
  if (!ip.includes(":")) return null;
  const [head, tail = ""] = ip.split("::");
  if (ip.split("::").length > 2) return null;
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const missing = 8 - h.length - t.length;
  if (missing < 0 || (!ip.includes("::") && missing !== 0)) return null;
  const all = [...h, ...Array(missing).fill("0"), ...t];
  const out: number[] = [];
  for (const g of all) {
    if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
    out.push(parseInt(g, 16));
  }
  return out;
}

function inV6Cidr(ip: string, cidr: string): boolean {
  const [base, bitsStr] = cidr.split("/");
  const a = ipv6Hextets(ip);
  const b = ipv6Hextets(base);
  if (!a || !b) return false;
  let bits = Number(bitsStr);
  for (let i = 0; i < 8 && bits > 0; i++) {
    const take = Math.min(16, bits);
    const mask = (0xffff << (16 - take)) & 0xffff;
    if ((a[i] & mask) !== (b[i] & mask)) return false;
    bits -= take;
  }
  return true;
}

export function isCloudflareIp(ip: string): boolean {
  const addr = ip.replace(/^::ffff:/i, "");
  if (addr.includes(":")) return CLOUDFLARE_V6.some((c) => inV6Cidr(addr, c));
  return CLOUDFLARE_V4.some((c) => inV4Cidr(addr, c));
}

export function clientIpFrom(get: (name: string) => string | null): string {
  const peer =
    get("x-real-ip")?.trim() ||
    get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "local";
  const cf = get("cf-connecting-ip")?.trim();
  if (cf && peer !== "local" && isCloudflareIp(peer)) return cf;
  return peer;
}
