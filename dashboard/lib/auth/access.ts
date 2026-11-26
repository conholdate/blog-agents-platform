import { createHmac, timingSafeEqual } from "crypto";

export type Role = "editor" | "viewer";

export const SESSION_COOKIE = "dashboard_session";
export const SESSION_MAX_AGE_S = 7 * 24 * 60 * 60;

interface AuthEnv {
  editorPin?: string;
  viewerPin?: string;
  secret?: string;
}

function envFromProcess(): AuthEnv {
  return {
    editorPin: process.env.DASHBOARD_EDITOR_PIN,
    viewerPin: process.env.DASHBOARD_VIEWER_PIN,
    secret: process.env.DASHBOARD_SESSION_SECRET,
  };
}

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  // timingSafeEqual throws (rather than returning false) on mismatched lengths.
  return aBuf.length === bBuf.length && timingSafeEqual(aBuf, bBuf);
}

function pinFor(role: Role, env: AuthEnv): string | undefined {
  return role === "editor" ? env.editorPin : env.viewerPin;
}

export function roleForPin(pin: string, env: AuthEnv = envFromProcess()): Role | null {
  if (!pin) return null;
  if (env.editorPin && safeEqual(pin, env.editorPin)) return "editor";
  if (env.viewerPin && safeEqual(pin, env.viewerPin)) return "viewer";
  return null;
}

// The current PIN is part of the signed message, so changing a PIN in Vercel
// signs out everyone who unlocked with the old one.
function sign(role: Role, expiresAt: number, env: AuthEnv): string | null {
  const pin = pinFor(role, env);
  if (!env.secret || !pin) return null;
  return createHmac("sha256", env.secret).update(`${role}.${expiresAt}.${pin}`).digest("base64url");
}

export function createSessionToken(role: Role, nowMs = Date.now(), env: AuthEnv = envFromProcess()): string | null {
  const expiresAt = Math.floor(nowMs / 1000) + SESSION_MAX_AGE_S;
  const signature = sign(role, expiresAt, env);
  return signature ? `${role}.${expiresAt}.${signature}` : null;
}

export function roleFromSessionToken(
  token: string | undefined,
  nowMs = Date.now(),
  env: AuthEnv = envFromProcess(),
): Role | null {
  if (!token) return null;
  const [role, expiresAtRaw, signature] = token.split(".");
  if (role !== "editor" && role !== "viewer") return null;
  const expiresAt = Number(expiresAtRaw);
  if (!Number.isInteger(expiresAt) || expiresAt * 1000 <= nowMs) return null;
  const expected = sign(role, expiresAt, env);
  return expected && signature && safeEqual(signature, expected) ? role : null;
}
