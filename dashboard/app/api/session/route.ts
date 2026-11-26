import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, roleForPin, SESSION_COOKIE, SESSION_MAX_AGE_S } from "@/lib/auth/access";

// Slows down PIN guessing; there is no shared store for a real per-IP rate limit.
const FAILED_ATTEMPT_DELAY_MS = 1500;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const pin = typeof body?.pin === "string" ? body.pin : "";
  const role = roleForPin(pin);
  const token = role ? createSessionToken(role) : null;

  if (!role || !token) {
    await new Promise((resolve) => setTimeout(resolve, FAILED_ATTEMPT_DELAY_MS));
    return NextResponse.json({ error: "Incorrect PIN." }, { status: 401 });
  }

  const res = NextResponse.json({ role });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
