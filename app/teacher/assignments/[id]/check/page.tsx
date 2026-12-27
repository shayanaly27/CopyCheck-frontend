"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Check, CircleAlert, LoaderCircle, RefreshCw } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { api, type CheckRun } from "@/lib/api";

export default function CheckPage() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const runId = search.get("run");
  const [run, setRun] = useState<CheckRun | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!runId) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function poll() {
      try {
        const result = await api.check(runId!);
        if (!alive) return;
        setRun(result);
        if (result.status === "completed") router.replace(`/teacher/results/${id}?run=${encodeURIComponent(result.id)}`);
        else if (result.status === "failed") setError(result.error_message || "The originality check failed.");
        else timer = setTimeout(poll, 1000);
      } catch (e) { if (alive) setError(e instanceof Error ? e.message : "Could not read check status."); }
    }
    poll();
    return () => { alive = false; if (timer) clearTimeout(timer); };
  }, [id, runId, router]);

  const failed = !runId || !!error || run?.status === "failed";
  const progress = run?.status === "completed" ? 100 : run?.status === "running" ? 65 : 10;
  return <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] lg:h-svh lg:p-5"><div className="flex min-h-svh flex-col overflow-hidden bg-[#eeeefe] lg:h-full lg:flex-row lg:rounded-3xl"><Sidebar /><main className="grid min-h-0 flex-1 place-items-center p-4"><section className="w-full max-w-2xl rounded-3xl bg-white p-7 text-center shadow-xl">{failed?<span className="mx-auto grid size-20 place-items-center rounded-full bg-rose-100 text-rose-700"><CircleAlert className="size-9" /></span>:<span className="mx-auto grid size-20 place-items-center rounded-full bg-indigo-100 text-indigo-700"><LoaderCircle className="size-10 animate-spin" /></span>}<h1 className="mt-4 text-3xl font-extrabold">{failed?"Plagiarism check failed":"Checking submissions"}</h1><p className="mt-2 text-indigo-900">{failed?(error||"No check run was provided."):`${run?.pair_count ?? "…"} comparisons · ${run?.process_count ?? "…"} MPI processes · ${run?.threshold ?? "…"}% threshold`}</p>{!failed&&<div className="mt-5 flex items-center gap-3"><div className="h-3 flex-1 overflow-hidden rounded-full bg-indigo-100"><div className="h-full rounded-full bg-indigo-700 transition-all" style={{width:`${progress}%`}} /></div><b>{progress}%</b></div>}{failed&&<button onClick={()=>router.push(`/teacher/assignments/${id}`)} className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-700 px-5 font-semibold text-white"><RefreshCw className="size-4" />Return to assignment</button>}<p className="mt-5 flex items-center justify-center gap-2 text-sm text-indigo-800">{run?.status==="completed"&&<Check className="size-4" />}Status: {run?.status ?? "Connecting"}</p></section></main></div></div>;
}

