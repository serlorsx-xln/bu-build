-- Language the person last used, so emails sent without them being on the
-- site (requests, interest, daily digest) arrive in their own language.
ALTER TABLE "User" ADD COLUMN "locale" TEXT;
