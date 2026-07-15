# Deploy BU Build บน VPS (Bangkok University)

คู่มือ deploy production สำหรับ pilot บน VPS ของ BU พร้อม Resend subdomain และ Cloudflare R2

## สิ่งที่ต้องมีก่อนเริ่ม

| รายการ | รายละเอียด |
|--------|------------|
| VPS | Ubuntu 22.04/24.04, 2 vCPU, 4 GB RAM, port 80/443 |
| โดเมน | `bubuild.app` (pilot เร็ว) หรือ `build.bu.ac.th` (official — รอ IT) |
| Resend | บัญชี + verify subdomain เช่น `login.bubuild.app` |
| Cloudflare R2 | bucket สำหรับรูป avatar/cover |
| Admin email | `@bu.ac.th` จริงสำหรับ `SEED_ADMIN_EMAIL` |

---

## ขั้นที่ 1 — Bootstrap VPS

SSH เข้า VPS แล้วรัน (ต้องมี sudo):

```bash
git clone <repo-url> /opt/bubuild
cd /opt/bubuild
sudo bash deploy/install-vps.sh
```

สคริปต์จะติดตั้ง: Node 20, pnpm, PM2, PostgreSQL, nginx, certbot, ufw  
และพิมพ์ **DATABASE_URL** + รหัสผ่าน DB ให้ copy ไว้

---

## ขั้นที่ 2 — ตั้งค่า Resend (OTP email)

1. สมัคร [Resend](https://resend.com) → **Domains** → Add domain (`bubuild.app`)
2. ตั้ง DNS records ตามที่ Resend แสดง (SPF, DKIM)
3. รอ verify → สร้าง API key
4. ตั้ง `EMAIL_FROM="BU Build <login@bubuild.app>"`

OTP ส่ง **ไป** `@bu.ac.th` ได้ แม้ FROM เป็น subdomain ของคุณ

---

## ขั้นที่ 3 — ตั้งค่า Cloudflare R2

1. Cloudflare Dashboard → R2 → Create bucket `bubuild-uploads`
2. เปิด public access หรือ custom domain `cdn.bubuild.app`
3. สร้าง API token (Object Read & Write)
4. ใส่ใน `.env`:

```env
STORAGE_DRIVER=r2
R2_ACCOUNT_ID="..."
R2_ACCESS_KEY_ID="..."
R2_SECRET_ACCESS_KEY="..."
R2_BUCKET="bubuild-uploads"
R2_PUBLIC_URL="https://cdn.bubuild.app"
```

---

## ขั้นที่ 4 — Environment variables

```bash
cd /opt/bubuild
bash deploy/gen-secrets.sh          # สร้าง AUTH_SECRET
cp deploy/.env.production.example .env
nano .env                           # แก้ค่าทั้งหมด
```

ค่าสำคัญ:

```env
NEXT_PUBLIC_APP_URL="https://bubuild.app"
AUTH_SECRET="<จาก gen-secrets.sh>"
DEV_LOG_OTP="false"
DATABASE_URL="postgresql://bubuild:...@127.0.0.1:5432/bubuild?schema=public"
DIRECT_DATABASE_URL="<เหมือน DATABASE_URL บน VPS>"
SEED_ADMIN_EMAIL="yourname@bu.ac.th"
SEED_DEMO="false"
```

---

## ขั้นที่ 5 — Deploy แอป + DB

```bash
cd /opt/bubuild
bash deploy/deploy-app.sh
```

สคริปต์จะ: `pnpm install` → `pnpm build` → migrate + SQL → **prod seed** (categories/tags/admin เท่านั้น ไม่มี demo users) → PM2 start

ตรวจสอบ local:

```bash
curl -s http://127.0.0.1:3000/api/health
# {"ok":true,"db":"connected"}
```

---

## ขั้นที่ 6 — Nginx + SSL

1. ชี้ DNS A record ของโดเมนมาที่ IP ของ VPS
2. แก้ `server_name` ใน [`deploy/nginx.conf`](../deploy/nginx.conf) ถ้าใช้โดเมนอื่น
3. ติดตั้ง config:

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/bubuild
sudo ln -sf /etc/nginx/sites-available/bubuild /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d bubuild.app -d www.bubuild.app
```

**SSE realtime:** config มี block `/api/realtime` แยกไว้แล้ว (proxy_buffering off)

---

## ขั้นที่ 7 — Smoke test

```bash
bash deploy/smoke.sh https://bubuild.app
```

Manual checklist:

- [ ] Login OTP ด้วย `@bu.ac.th` จริง → ได้ email
- [ ] Onboarding → สร้างโปรเจกต์ → upload รูป
- [ ] DM + notification
- [ ] Admin `/admin` — tabs ไทยครบ
- [ ] Guest browse `/feed` ได้โดยไม่ login

---

## Soft launch (pilot)

1. แชร์ URL กับกลุ่ม pilot (~30–100 คน): ชมรม / รายวิชา / hackathon
2. ตั้ง moderator 1–2 คนใน Admin → Users
3. **Feature โปรเจกต์ใหม่ 2–3 รายการ/สัปดาห์** (Admin → Projects → Feature / Pin)
4. Moderator **comment จริง** อย่างน้อย 1 โปรเจกต์/วัน สัปดาห์แรก
5. ชวน pilot กรอก **skills + interests** ใน onboarding (match notification ทำงานดีขึ้น)
6. โพสต์ใน **Space** รายวิชา/ชมรม — อย่าปล่อย feed ว่าง
7. เก็บ feedback 2–4 สัปดาห์

### Signal Amplifier (หลัง deploy)

- โพสต์โปรเจกต์ → ระบบ **แจ้งเตือนคนที่ match** อัตโนมัติ (skills/interests/tags)
- Author ดู stats ที่ `/my-projects` (views, interested, requests)
- Optional: cron digest `pnpm digest:send` (users เปิดใน Settings)
- **i18n:** ครบ en / th / zh / ja ทั้งไฟล์ (677 leaf keys) — ตรวจด้วย `pnpm i18n:check`
- **ProjectCard interest:** toggle bookmark ทุก list (feed, discover, featured, search, profile, related) พร้อม optimistic count

### Pre-release verify (local / CI)

```bash
pnpm typecheck && pnpm test && pnpm i18n:check && pnpm build && pnpm test:e2e
```

- Unit tests: 23+ (รวม `notify-matches.test.ts`)
- i18n: `pnpm i18n:check` — th/zh/ja ต้อง match en 100%
- E2E: 9 tests (auth, project + shared, admin feature/pin, interest toggle, smoke)
- หลัง deploy: `pnpm exec prisma migrate deploy` + `tsx prisma/apply-sql.ts`

```bash
# cron ตัวอย่าง — digest รายวัน 08:00
0 8 * * * cd /opt/bubuild && pnpm digest:send >> /var/log/bubuild-digest.log 2>&1
```

---

## Ops รายสัปดาห์

| งาน | คำสั่ง |
|-----|--------|
| ดู log | `pm2 logs bubuild` |
| Restart | `pm2 restart bubuild` |
| Update code | `git pull && pnpm install && pnpm build && pm2 restart bubuild` |
| Backup DB | `bash deploy/backup-db.sh` (ตั้ง cron รายวัน) |
| Uptime | ตั้ง UptimeRobot ping `/api/health` |

---

## Docker (ทางเลือก)

```bash
cp deploy/.env.production.example .env
# ตั้ง POSTGRES_PASSWORD ใน .env หรือ export
docker compose -f deploy/docker-compose.prod.yml up -d --build
```

แนะนำ native + PM2 สำหรับ BU VPS (realtime SSE ทำงานดีกว่า instance เดียว)

---

## Scripts สรุป

| Script | หน้าที่ |
|--------|--------|
| `deploy/install-vps.sh` | Bootstrap Ubuntu VPS |
| `deploy/gen-secrets.sh` | สร้าง AUTH_SECRET |
| `deploy/deploy-app.sh` | Build + migrate + prod seed + PM2 |
| `deploy/smoke.sh` | Health + manual checklist |
| `pnpm db:seed:prod` | Seed production (no demo data) |
| `pnpm db:setup:prod` | migrate + sql + prod seed |

---

## Troubleshooting

| ปัญหา | แก้ |
|-------|-----|
| OTP ไม่มา | ตรวจ `RESEND_API_KEY`, `DEV_LOG_OTP=false`, domain verified |
| Upload ล้มเหลว | ตรวจ `STORAGE_DRIVER=r2` และ R2 credentials |
| `AUTH_SECRET` error | ต้องไม่ใช่ค่า default ใน production |
| Realtime ไม่ทำงาน | รัน PM2 แค่ 1 instance; ตรวจ nginx `/api/realtime` |
| INSUFFICIENT_PATH i18n | อย่าใช้ `.` ใน JSON keys — ใช้ nested object |
| Rate limit ช้า | ตั้ง `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (optional) |

---

## Upstash Redis (optional)

Rate limit (OTP, posting, DM) ใช้ Postgres ได้ — แต่ถ้า traffic สูง แนะนำ Upstash:

1. สร้าง database ที่ [upstash.com](https://upstash.com)
2. ใส่ใน `.env`:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
3. Restart app — ถ้า Redis ล้มเหลวจะ fallback Postgres อัตโนมัติ

---

## Testing (local / CI)

| คำสั่ง | หน้าที่ |
|--------|--------|
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | E2E (Playwright) — ต้องมี Postgres |
| `pnpm typecheck && pnpm build` | ก่อน deploy |

E2E ใช้ `E2E_TEST_MODE=true` + OTP คงที่ `123456` (localhost เท่านั้น — ห้ามเปิดบน production)

CI รัน E2E อัตโนมัติบน GitHub Actions (Postgres service + Playwright)

---

## PWA

- `manifest.webmanifest` — installable
- `/sw.js` — cache static assets + offline fallback
- ลงทะเบียน service worker อัตโนมัติเมื่อเปิดแอป

---

## ย้ายไป `build.bu.ac.th` ภายหลัง

1. IT ชี้ DNS A record → VPS
2. อัปเดต `NEXT_PUBLIC_APP_URL` + nginx `server_name`
3. `sudo certbot --nginx -d build.bu.ac.th`
4. `pm2 restart bubuild`
