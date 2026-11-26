import { NextResponse, type NextRequest } from "next/server";
import { roleFromSessionToken, SESSION_COOKIE } from "@/lib/auth/access";
import { checkApiAccess } from "@/lib/auth/guard";

// The webhook authenticates itself with REPO_DOCTOR_WEBHOOK_SECRET inside the route.
const PUBLIC_PATHS = ["/unlock", "/api/session", "/api/repo-doctor/webhook"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PATHS.includes(pathname)) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return checkApiAccess(request) ?? NextResponse.next();
  }

  if (!roleFromSessionToken(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.redirect(new URL("/unlock", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Can't exclude "any path with a dot": API paths carry domains like blog.aspose.com.
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpe?g|gif|svg|ico|webp)$).*)"],
};
