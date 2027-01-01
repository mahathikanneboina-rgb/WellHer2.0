import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/complete-profile",
  "/nutritech",
  "/nutriher",
  "/femtech",
  "/mentalwellbeing",
];

/**
 * Optimistic Next.js 16 route protection proxy.
 * Checks for an Auth.js session cookie before loading any app module.
 * Only the landing home page (`/`) and auth routes remain public;
 * clicking any module (`/dashboard`, `/nutritech`, `/nutriher`, `/femtech`,
 * `/mentalwellbeing`, `/complete-profile`) redirects unauthenticated users
 * to `/login` (with link to `/signup`).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const hasSessionCookie = request.cookies
    .getAll()
    .some(
      (cookie) =>
        cookie.name.startsWith("authjs.session-token") ||
        cookie.name.startsWith("__Secure-authjs.session-token")
    );

  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/complete-profile/:path*",
    "/nutritech/:path*",
    "/nutriher/:path*",
    "/femtech/:path*",
    "/mentalwellbeing/:path*",
  ],
};
