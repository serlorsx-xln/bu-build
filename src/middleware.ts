import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "bu_session";

// Routes that require an authenticated session. Deep authorization (role,
// status, profile completeness) is enforced in server components/actions;
// this is a fast cookie-presence gate to bounce guests to /.
const PROTECTED_PREFIXES = [
  "/new",
  "/me",
  "/my-projects",
  "/messages",
  "/notifications",
  "/settings",
  "/requests",
  "/onboarding",
  "/admin",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const needsAuth = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (!needsAuth) return NextResponse.next();

  const hasSession = req.cookies.has(SESSION_COOKIE);
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/new/:path*",
    "/me/:path*",
    "/my-projects",
    "/my-projects/:path*",
    "/messages/:path*",
    "/notifications/:path*",
    "/settings/:path*",
    "/requests/:path*",
    "/onboarding/:path*",
    "/admin/:path*",
  ],
};
