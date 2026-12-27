"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, hasSession, type User } from "@/lib/api";

export default function AuthGuard({ role, children }: { role: "teacher" | "student"; children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    if (!hasSession()) { router.replace("/"); return; }
    api.me().then((value) => {
      if (!active) return;
      if (value.role !== role) router.replace(value.role === "teacher" ? "/teacher" : "/student");
      else { setUser(value); setReady(true); }
    }).catch(() => { if (active) router.replace("/"); });
    return () => { active = false; };
  }, [role, router]);

  if (!ready || !user) return <main className="grid min-h-svh place-items-center bg-[#eeeefe] font-semibold text-indigo-900">Loading CopyCheck…</main>;
  return children;
}
