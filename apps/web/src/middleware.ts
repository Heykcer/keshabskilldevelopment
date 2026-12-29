import { NextResponse, type NextRequest } from "next/server";

const PORTAL_COOKIE_NAME = "ksdf_access_token";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtectedPortal =
    pathname === "/student" ||
    pathname.startsWith("/student/") ||
    pathname === "/branch" ||
    pathname.startsWith("/branch/");

  if (isProtectedPortal) {
    const hasCookie = Boolean(req.cookies.get(PORTAL_COOKIE_NAME)?.value);
    if (!hasCookie) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/student", "/student/:path*", "/branch", "/branch/:path*"],
};
