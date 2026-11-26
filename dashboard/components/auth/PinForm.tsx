"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PinForm() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    if (res.ok) {
      window.location.href = "/";
      return;
    }
    setPending(false);
    setError(true);
    setPin("");
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="password"
        autoComplete="current-password"
        value={pin}
        onChange={(e) => { setPin(e.target.value); setError(false); }}
        placeholder="PIN"
        aria-label="Dashboard PIN"
        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-center tracking-[0.3em] text-[16px] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400"
      />
      {error && <p className="text-[12px] text-red-500 dark:text-red-400 text-center">Incorrect PIN. Try again.</p>}
      <Button type="submit" disabled={pin.length === 0 || pending} className="w-full">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Unlock
      </Button>
    </form>
  );
}
