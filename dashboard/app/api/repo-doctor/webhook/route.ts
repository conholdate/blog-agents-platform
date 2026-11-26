import { NextRequest, NextResponse } from "next/server";
import { scanDomain } from "@/lib/repo-doctor/repo-doctor";
import { getRepoDoctorTarget } from "@/lib/repo-doctor/repo-doctor-config";
import { setCached } from "@/lib/cache";
import { hasRepoDoctorSecret } from "@/lib/auth/machine";

// The content repo's on-commit workflow POSTs here after a push touching the redirects file.
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  if (!hasRepoDoctorSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let domain: string;
  try {
    const body = await req.json();
    if (typeof body.domain !== "string" || !body.domain) throw new Error("domain is required");
    domain = body.domain;
  } catch {
    return NextResponse.json({ error: "Request body must be JSON with a domain string." }, { status: 400 });
  }

  if (!getRepoDoctorTarget(domain)) {
    return NextResponse.json({ error: `Repo Doctor is not configured for ${domain}.` }, { status: 400 });
  }

  try {
    const result = await scanDomain(domain);
    setCached(`repo-doctor:results:${domain}`, result);
    return NextResponse.json({ issueCount: result.issues.length });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
