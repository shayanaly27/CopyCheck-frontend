"use client";

import "@fontsource-variable/inter";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, Flag, Layers, Search, Settings, Zap } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { api, type CheckRun, type Pair } from "@/lib/api";

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const requestedRun = search.get("run");
  const [run, setRun] = useState<CheckRun | null>(null);
  const [pairs, setPairs] = useState<Pair[]>([]);
  const [query, setQuery] = useState("");
  const [minimum, setMinimum] = useState(40);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const runs = requestedRun ? [] : await api.checks(id);
        const selected = requestedRun ? await api.check(requestedRun) : runs[0];
        if (!selected) throw new Error("No originality check has been run for this assignment yet.");
        if (selected.status !== "completed") throw new Error(`This check is ${selected.status}. Open it again from the assignment page to refresh.`);
        const data = await api.pairs(selected.id);
        if (alive) { setRun(selected); setPairs(data); }
      } catch (e) { if (alive) setError(e instanceof Error ? e.message : "Could not load originality results."); }
    }
    load(); return () => { alive = false; };
  }, [id, requestedRun]);

  const shown = useMemo(() => pairs.filter((p) => p.score >= minimum && `${p.student_a_name} ${p.student_b_name} ${p.file_a} ${p.file_b}`.toLowerCase().includes(query.trim().toLowerCase())), [pairs, minimum, query]);
  function exportCsv() {
    const quote = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const lines = [["Student A","File A","Student B","File B","Similarity","Flagged"], ...shown.map((p)=>[p.student_a_name,p.file_a,p.student_b_name,p.file_b,`${p.score}%`,p.flagged?"Yes":"No"])].map((row)=>row.map((v)=>quote(String(v))).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([lines],{type:"text/csv;charset=utf-8"})); const a=document.createElement("a");a.href=url;a.download=`copycheck-${id}-results.csv`;a.click();URL.revokeObjectURL(url);
  }
  const flagged = pairs.filter((p)=>p.flagged).length;
  const highest = pairs.reduce((max,p)=>Math.max(max,p.score),0);
  return <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] lg:h-svh lg:p-5"><div className="flex min-h-svh flex-col overflow-hidden bg-[#eeeefe] lg:h-full lg:flex-row lg:rounded-3xl"><Sidebar /><main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-5 py-7 lg:px-8"><Link href={`/teacher/assignments/${id}`} className="flex items-center gap-2 font-semibold text-indigo-700"><ArrowLeft className="size-4" /> Back to assignment</Link><header className="mt-4"><span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-700">Originality results</span><h1 className="mt-3 text-3xl font-extrabold">Comparison pairs</h1><p className="text-indigo-900">{run?`${run.process_count} processes · ${run.runtime_seconds}s runtime · ${run.threshold}% threshold`:"Loading results…"}</p></header>{error&&<p role="alert" className="mt-5 rounded-xl bg-rose-100 p-4 text-rose-800">{error}</p>}<section className="mt-5 grid gap-3 sm:grid-cols-3"><article className="rounded-2xl border border-indigo-100 bg-white p-4"><Layers className="size-5 text-indigo-700" /><p className="mt-2 text-sm">Pairs compared</p><strong className="text-2xl">{run?.pair_count ?? "—"}</strong></article><article className="rounded-2xl border border-indigo-100 bg-white p-4"><Flag className="size-5 text-rose-600" /><p className="mt-2 text-sm">Flagged pairs</p><strong className="text-2xl">{flagged}</strong></article><article className="rounded-2xl border border-indigo-100 bg-white p-4"><Zap className="size-5 text-violet-600" /><p className="mt-2 text-sm">Highest similarity</p><strong className="text-2xl">{highest}%</strong><Settings className="sr-only" /></article></section><div className="mt-5 flex flex-wrap gap-3"><label className="flex h-11 min-w-56 flex-1 items-center gap-2 rounded-xl border border-indigo-200 bg-white px-3"><Search className="size-4 text-indigo-700" /><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search students or files..." className="min-w-0 flex-1 outline-none" /></label><label className="flex items-center gap-3 rounded-xl bg-white px-3 text-sm font-semibold">Minimum: {minimum}%<input type="range" min="0" max="100" step="5" value={minimum} onChange={(e)=>setMinimum(Number(e.target.value))} className="accent-indigo-600" /></label><button onClick={exportCsv} disabled={!pairs.length} className="flex h-11 items-center gap-2 rounded-xl bg-indigo-700 px-4 font-semibold text-white disabled:opacity-40"><Download className="size-4" />Export CSV</button></div><section className="mt-4 overflow-x-auto rounded-2xl border border-indigo-100 bg-white"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-indigo-100"><tr>{["#","Student A","Student B","Similarity","Review",""].map((h)=><th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-indigo-100">{shown.map((p,i)=><tr key={p.id}><td className="px-4 py-3 font-bold">{i+1}</td><td className="px-4 py-3">{p.student_a_name}<small className="block">{p.file_a}</small></td><td className="px-4 py-3">{p.student_b_name}<small className="block">{p.file_b}</small></td><td className="px-4 py-3 font-extrabold">{p.score}%</td><td className="px-4 py-3"><span className={`rounded-full px-3 py-1 font-semibold ${p.flagged?"bg-rose-100 text-rose-700":"bg-emerald-100 text-emerald-700"}`}>{p.flagged?"Flagged":"Below threshold"}</span></td><td className="px-4 py-3"><Link href={`/teacher/results/${id}/compare/${p.id}?run=${run?.id}`} className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-3 py-2 font-semibold text-white">Review <ArrowRight className="size-4" /></Link></td></tr>)}{!shown.length&&!error&&<tr><td colSpan={6} className="p-8 text-center">No pairs match the selected filters.</td></tr>}</tbody></table></section><p className="mt-4 rounded-xl bg-indigo-100 p-4 text-sm text-indigo-900">A similarity score is a signal for teacher review, not proof of copying.</p></main></div></div>;
}
