import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/complete-profile",
  "/femtech/calendar",
  "/femtech/symptoms",
  "/femtech/insights",
  "/femtech/hormones",
  "/femtech/myths",
];

/**
 * Optimistic Next.js 16 route protection proxy.
 * Checks for an Auth.js session cookie before loading private pages.
 * Public educational pages (`/femtech`, `/femtech/life-stages`) remain
 * accessible like other modules, while all private FemTech pages and API
 * routes enforce cryptographic verification server-side (`await auth()` and
 * `requireAuthSession()`).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const hasSessionCookie =
    request.cookies.has("authjs.session-token") ||
    request.cookies.has("__Secure-authjs.session-token");

  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/complete-profile/:path*",
    "/femtech/calendar/:path*",
    "/femtech/symptoms/:path*",
    "/femtech/insights/:path*",
    "/femtech/hormones/:path*",
    "/femtech/myths/:path*",
  ],
};
