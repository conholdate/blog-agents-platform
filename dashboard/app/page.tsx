import { redirect } from "next/navigation";
import { AppShell } from "@/components/sheets/AppShell";
import { RoleProvider } from "@/components/auth/ViewerContext";
import { getRole } from "@/lib/auth/viewer";

export default async function HomePage() {
  const role = await getRole();
  if (!role) redirect("/unlock");

  return (
    <RoleProvider role={role}>
      <AppShell />
    </RoleProvider>
  );
}
