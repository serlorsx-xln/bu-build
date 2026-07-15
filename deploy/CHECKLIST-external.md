# External services checklist (Resend + R2)

Complete these **before** running `deploy/deploy-app.sh` on production.

## Resend (OTP email)

- [ ] Create account at https://resend.com
- [ ] Add domain (e.g. `bubuild.app`)
- [ ] Add DNS records (SPF, DKIM) at your DNS provider
- [ ] Wait for domain verification (green check)
- [ ] Create API key → `RESEND_API_KEY`
- [ ] Set `EMAIL_FROM="BU Build <login@bubuild.app>"`
- [ ] Set `DEV_LOG_OTP="false"`
- [ ] Test: send login OTP to your `@bu.ac.th` email

## Cloudflare R2 (media uploads)

- [ ] Create R2 bucket `bubuild-uploads`
- [ ] Enable public access OR attach custom domain `cdn.bubuild.app`
- [ ] Create API token with read/write on bucket
- [ ] Set env vars:
  - `STORAGE_DRIVER=r2`
  - `R2_ACCOUNT_ID`
  - `R2_ACCESS_KEY_ID`
  - `R2_SECRET_ACCESS_KEY`
  - `R2_BUCKET`
  - `R2_PUBLIC_URL`
- [ ] Test: upload avatar in settings after deploy

## DNS

- [ ] A record: `bubuild.app` → VPS IP
- [ ] (Optional) CNAME: `cdn.bubuild.app` → R2 public URL
- [ ] (Optional) Resend DKIM/SPF records
