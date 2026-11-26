import { cookies } from "next/headers";
import { roleFromSessionToken, SESSION_COOKIE, type Role } from "./access";

export async function getRole(): Promise<Role | null> {
  return roleFromSessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}
