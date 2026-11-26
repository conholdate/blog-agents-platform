import { NextResponse, type NextRequest } from "next/server";
import { roleFromSessionToken, SESSION_COOKIE } from "./access";
import { hasRepoDoctorSecret } from "./machine";

const READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const MACHINE_RUN_PATH = /^\/api\/repo-doctor\/[^/]+\/run$/;

// Returns a 401/403 response to send back, or null when the request may proceed.
export function checkApiAccess(req: NextRequest): NextResponse | null {
  if (req.method === "POST" && MACHINE_RUN_PATH.test(req.nextUrl.pathname) && hasRepoDoctorSecret(req)) {
    return null;
  }

  const role = roleFromSessionToken(req.cookies.get(SESSION_COOKIE)?.value);
  if (!role) {
    return NextResponse.json({ error: "Enter the dashboard PIN to continue." }, { status: 401 });
  }
  if (!READ_METHODS.has(req.method) && role !== "editor") {
    return NextResponse.json({ error: "Only editors can make changes. You have view-only access." }, { status: 403 });
  }
  return null;
}
