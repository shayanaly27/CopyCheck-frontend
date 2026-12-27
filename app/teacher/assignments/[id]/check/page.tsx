"use client";

import "@fontsource-variable/inter";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleAlert, Info, LoaderCircle, RefreshCw, Search } from "lucide-react";
import Sidebar from "@/components/Sidebar";

const steps = [
  { title: "Queued", note: "All submissions are in the queue.", end: 10 },
  { title: "Reading files", note: "Extracting content from submissions...", end: 35 },
  { title: "Comparing pairs", note: "Analyzing for similarity...", end: 90 },
  { title: "Saving results", note: "Finalizing the report...", end: 100 },
];

export default function CheckPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [processes, setProcesses] = useState("4");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setProcesses(query.get("processes") ?? "4");
    setFailed(query.has("fail"));
  }, []);

  // Fake progress. Replace with polling your FastAPI job status later.
  useEffect(() => {
    if (failed) return;
    if (progress >= 100) {
      router.replace("/teacher/results/3");
      return;
    }
    const timer = setTimeout(() => setProgress(progress + 5), 350);
    return () => clearTimeout(timer);
  }, [progress, failed, router]);

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[calc(var(--u)*20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[calc(var(--u)*28)] lg:shadow-2xl">
        <Sidebar />

        <main className="relative isolate grid min-h-0 min-w-0 flex-1 place-items-center overflow-y-auto p-4">
          <svg className="pointer-events-none absolute inset-0 -z-10 size-full" viewBox="0 0 1100 900" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 520C250 420 420 720 700 520S950 200 1100 150V900H0Z" fill="#b8b6f8" opacity=".22" />
            <path d="M0 720C280 620 500 880 780 700S1000 470 1100 450V900H0Z" fill="#aaa8f5" opacity=".2" />
          </svg>

          <section className="w-full max-w-2xl rounded-[22px] bg-[#fdfdff] p-6 text-center shadow-2xl shadow-indigo-900/15 sm:p-8">
            <span className={`mx-auto grid size-24 place-items-center rounded-full ${failed ? "bg-rose-100" : "bg-indigo-200"}`}>
              <span className={`grid size-16 place-items-center rounded-full text-white ${failed ? "bg-rose-500" : "bg-indigo-700"}`}>
                {failed ? <CircleAlert className="size-9" /> : <Search className="size-8 stroke-3" />}
              </span>
            </span>

            {failed ? (
              <div role="alert">
                <h1 className="mt-4 text-3xl font-extrabold">Plagiarism check failed</h1>
                <p className="mx-auto mt-3 max-w-lg text-lg text-[#33386f]">An unexpected error occurred while checking for plagiarism. Please try again.</p>
                <button onClick={() => { setProgress(0); setFailed(false); }}
                  className="mt-5 inline-flex h-13 cursor-pointer items-center gap-3 rounded-[12px] bg-indigo-700 px-10 text-lg font-semibold text-white hover:bg-indigo-600">
                  <RefreshCw className="size-5" /> Try again
                </button>
              </div>
            ) : (
              <>
                <h1 className="mt-4 text-3xl font-extrabold">Checking 38 submissions</h1>
                <p className="mt-1 text-lg text-[#33386f]">703 pairs across {processes} {processes === "1" ? "process" : "processes"}</p>

                <div className="mt-4 flex items-center gap-4">
                  <div role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="h-4 flex-1 rounded-full bg-indigo-100">
                    <div className="h-full rounded-full bg-indigo-700 transition-all" style={{ width: `${progress}%` }} />
                  </div>
                  <b className="w-16 rounded-full bg-indigo-100 py-1">{progress}%</b>
                </div>

                <ol className="mx-auto mt-6 max-w-sm text-left">
                  {steps.map((s, i) => {
                    const done = progress >= s.end;
                    const active = !done && progress >= (steps[i - 1]?.end ?? 0);
                    return (
                      <li key={s.title} className="relative flex gap-6 pb-5 last:pb-0">
                        {i < steps.length - 1 && <span className={`absolute top-9 left-4 h-[calc(100%-36px)] w-0.5 ${done ? "bg-indigo-700" : "bg-indigo-200"}`} />}
                        <span className={`grid size-9 shrink-0 place-items-center rounded-full ${done ? "bg-indigo-700 text-white" : "border-2 border-indigo-200 text-indigo-700"}`}>
                          {done && <Check className="size-5 stroke-3" />}
                          {active && <LoaderCircle className="size-6 animate-spin stroke-3" />}
                        </span>
                        <div>
                          <p className={active ? "font-bold" : "font-medium"}>{s.title}</p>
                          <p className="text-sm text-[#474c84]">{s.note}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>

                <p className="mt-6 flex items-center justify-center gap-2 text-[#33386f]">
                  <Info className="size-5 shrink-0 fill-indigo-600 text-white" /> You can leave this page. The check keeps running.
                </p>
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}