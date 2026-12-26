import { NextRequest, NextResponse } from "next/server";

const PRIVATE_PREFIXES = [
  "/dashboard",
  "/subjects",
  "/assessments",
  "/events",
  "/resources",
  "/profile",
  "/settings",
  "/help",
  "/admin",
];

const SESSION_COOKIE = "nutshell_session";
const DEMO_SESSION_COOKIE = "nutshell_demo_session";
const IS_DEMO = !process.env.NEXT_PUBLIC_API_URL;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivate = PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (!isPrivate) return NextResponse.next();

  const hasBackendCookie = request.cookies.has(SESSION_COOKIE);
  const demoRole = IS_DEMO ? request.cookies.get(DEMO_SESSION_COOKIE)?.value : undefined;
  const isAuthenticated = hasBackendCookie || (IS_DEMO && (demoRole === "student" || demoRole === "admin"));

  if (!isAuthenticated) {
    const signIn = request.nextUrl.clone();
    signIn.pathname = "/signin";
    signIn.searchParams.set("from", pathname);
    return NextResponse.redirect(signIn);
  }

  // In demo mode, keep students out of /admin unless they signed in with an admin demo session.
  if (
    IS_DEMO &&
    !hasBackendCookie &&
    demoRole === "student" &&
    (pathname === "/admin" || pathname.startsWith("/admin/"))
  ) {
    const dashboard = request.nextUrl.clone();
    dashboard.pathname = "/dashboard";
    return NextResponse.redirect(dashboard);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/subjects/:path*",
    "/assessments/:path*",
    "/events/:path*",
    "/resources/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/help/:path*",
    "/admin/:path*",
  ],
};
