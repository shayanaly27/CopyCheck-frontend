"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CircleAlert, FileText, ShieldCheck } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { api, submissionPdf, type Pair } from "@/lib/api";

export default function ComparePage() {
  const { id, pair: pairId } = useParams<{ id: string; pair: string }>();
  const search = useSearchParams();
  const runId = search.get("run");
  const [pair, setPair] = useState<Pair | null>(null);
  const [urls, setUrls] = useState<[string, string] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    let created: string[] = [];
    async function load() {
      try {
        if (!runId) throw new Error("Missing check run ID.");
        const all = await api.pairs(runId);
        const selected = all.find((item) => item.id === pairId);
        if (!selected) throw new Error("Comparison pair not found.");
        const [fileA, fileB] = await Promise.all([submissionPdf(selected.submission_a_id), submissionPdf(selected.submission_b_id)]);
        const next: [string, string] = [URL.createObjectURL(fileA), URL.createObjectURL(fileB)];
        created = next;
        if (alive) { setPair(selected); setUrls(next); }
      } catch (e) { if (alive) setError(e instanceof Error ? e.message : "Could not load these PDFs."); }
    }
    load();
    return () => { alive = false; created.forEach((url) => URL.revokeObjectURL(url)); };
  }, [pairId, runId]);

  const base = `/teacher/results/${id}?run=${encodeURIComponent(runId ?? "")}`;
  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[--spacing(20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] lg:[--spacing:var(--u)]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[calc(var(--u)*28)] lg:shadow-2xl">
        <Sidebar />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto bg-[#eeeefe] p-4">
          <header className="flex flex-wrap items-center gap-3"><Link href={`/teacher/assignments/${id}`} className="grid size-10 place-items-center rounded-xl bg-indigo-700 text-white" aria-label="Back to assignment"><ArrowLeft /></Link><span className="grid size-10 place-items-center rounded-xl bg-indigo-100 text-indigo-700"><FileText /></span><b className="text-xl">Submission comparison</b><Link href={base} className="ml-auto font-semibold text-indigo-700">Back to Results</Link></header>
          {error ? <p role="alert" className="rounded-xl bg-rose-100 p-4 text-rose-700">{error}</p> : !pair || !urls ? <p className="rounded-xl bg-white p-6">Loading comparison…</p> : <><section className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-indigo-100 bg-white p-4"><div className="flex min-w-60 items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-indigo-100 text-indigo-700">A</span><div><b>{pair.student_a_name}</b><small className="block">{pair.file_a}</small></div></div><p className={`flex items-center gap-2 rounded-full px-5 py-2 text-xl font-extrabold ${pair.flagged ? "bg-rose-100 text-rose-700" : "bg-indigo-100 text-indigo-700"}`}><CircleAlert className="size-5" />{pair.score}% similar</p><div className="flex min-w-60 items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-indigo-100 text-indigo-700">B</span><div><b>{pair.student_b_name}</b><small className="block">{pair.file_b}</small></div></div></section><div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2">{[{ name: pair.student_a_name, file: pair.file_a, url: urls[0] }, { name: pair.student_b_name, file: pair.file_b, url: urls[1] }].map((doc) => <section key={doc.url} className="flex min-h-[60vh] min-w-0 flex-col overflow-hidden rounded-2xl border border-indigo-100 bg-white"><header className="flex items-center gap-3 border-b border-indigo-100 bg-indigo-50 p-3"><FileText className="size-5 text-indigo-700" /><div className="min-w-0"><b className="block">{doc.name}</b><small className="block truncate">{doc.file}</small></div></header><iframe title={`PDF submitted by ${doc.name}`} src={doc.url} className="min-h-[55vh] flex-1" /></section>)}</div><p className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-100 p-3 text-sm text-indigo-900"><ShieldCheck className="size-5 shrink-0" />Similarity is a signal for review, not proof of copying.</p></>}
          <div className="flex justify-between"><Link href={base} className="flex items-center gap-2 text-sm font-semibold text-indigo-700"><ArrowLeft className="size-4" /> Results</Link><Link href={`/teacher/assignments/${id}`} className="flex items-center gap-2 text-sm font-semibold text-indigo-700">Assignment <ArrowRight className="size-4" /></Link></div>
        </main>
      </div>
    </div>
  );
}
