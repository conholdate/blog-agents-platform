import { timingSafeEqual } from "crypto";

// GitHub Actions callers (the content repos' on-commit webhook and this repo's
// scheduled Repo Doctor scan) can't sign in with Google, so they send this
// shared secret instead.
export function hasRepoDoctorSecret(req: Request): boolean {
  const expected = process.env.REPO_DOCTOR_WEBHOOK_SECRET;
  if (!expected) return false;
  const provided = req.headers.get("x-repo-doctor-secret") ?? "";
  const expectedBuf = Buffer.from(expected);
  const providedBuf = Buffer.from(provided);
  // timingSafeEqual throws (rather than returning false) on mismatched lengths.
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}
