"use client";

import { LogOut } from "lucide-react";
import { useRole } from "./ViewerContext";

export function UserMenu() {
  const role = useRole();

  async function lock() {
    await fetch("/api/session", { method: "DELETE" });
    window.location.href = "/unlock";
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      <span className="hidden sm:inline text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500">
        {role === "editor" ? "Editor" : "View only"}
      </span>
      <button
        onClick={lock}
        className="p-1.5 rounded-lg transition-colors text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
        title="Lock dashboard"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}
