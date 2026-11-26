import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { getRole } from "@/lib/auth/viewer";
import { PinForm } from "@/components/auth/PinForm";

export default async function UnlockPage() {
  if (await getRole()) redirect("/");

  return (
    <main className="flex-1 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-6 flex flex-col gap-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
            <Lock className="h-5 w-5 text-slate-600 dark:text-slate-300" />
          </span>
          <h1 className="text-[16px] font-semibold text-slate-900 dark:text-slate-100">Blog Agents Platform</h1>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">Enter the team PIN to continue.</p>
        </div>
        <PinForm />
      </div>
    </main>
  );
}
