"use client";

import "@fontsource-variable/inter";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Calendar, Check, ChevronLeft, ChevronRight, CircleAlert, Clock, Eye, FileText,
  GraduationCap, Play, Search, ShieldCheck, Users,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";

const named = [
  ["Zainab Ali", "mpi_mult.py"], ["Ahmed Raza", "matrix_mpi.cpp"], ["Ayesha Khan", "mpi_matrix.java"],
  ["Hassan Bin Tariq", ""], ["Fatima Noor", "matrix.py"], ["Danish Ali", "mpi_task.cpp"],
];

// Sample data: 40 students, 2 missing
const students = Array.from({ length: 40 }, (_, i) => {
  const [name, file] = named[i] ?? [`Student ${i + 1}`, i === 20 ? "" : `lab3_${i + 1}.py`];
  return { id: `2023-CS-${String(i + 1).padStart(3, "0")}`, name, file };
});
const submitted = students.filter((s) => s.file).length;
const percent = Math.round((submitted / students.length) * 100);
const size = 6;

const runs = [
  { processes: 4, threshold: 40, when: "2 min ago" },
  { processes: 8, threshold: 40, when: "1 day ago" },
  { processes: 4, threshold: 40, when: "2 days ago" },
];

const text = "text-[length:max(13px,calc(var(--u)*15))]";
const card = "rounded-2xl border border-indigo-100 bg-white/90 p-[calc(var(--u)*22)] max-lg:p-4 shadow-xl shadow-indigo-900/5";
const square = "grid size-10 cursor-pointer place-items-center rounded-lg border border-indigo-100 bg-white font-semibold disabled:cursor-default disabled:opacity-40";

export default function AssignmentPage() {
  const router = useRouter();
  const { id } = useParams();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [processes, setProcesses] = useState(4);
  const [threshold, setThreshold] = useState(40);
  const [viewing, setViewing] = useState("");

  const found = students.filter((s) => `${s.name} ${s.id}`.toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(found.length / size));
  const start = (page - 1) * size;
  const rows = found.slice(start, start + size);

  function check() {
    // Start the FastAPI job here later, then open the progress page.
    router.push(`/teacher/assignments/${id}/check?processes=${processes}`);
  }

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[calc(var(--u)*20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[calc(var(--u)*28)] lg:shadow-2xl">
        <Sidebar />

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-[max(20px,calc(var(--u)*30))] lg:px-[calc(var(--u)*32)]">
          <Link href="/teacher/assignments" className={`flex items-center gap-2 font-semibold text-indigo-700 ${text}`}>
            <ChevronLeft className="size-5" /> Back to Assignments
          </Link>

          <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-5">
              <span className="hidden size-[calc(var(--u)*80)] shrink-0 place-items-center rounded-2xl bg-indigo-100 text-indigo-600 sm:grid">
                <FileText className="size-[55%]" />
              </span>
              <div>
                <h1 className="text-[length:max(24px,calc(var(--u)*33))] font-extrabold">Lab 3: MPI Matrix Multiplication</h1>
                <p className={`mt-1 inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-1 font-semibold ${text}`}>
                  <GraduationCap className="size-4" /> Parallel and Distributed Computing (CS 401)
                </p>
                <p className={`mt-2 flex flex-wrap items-center gap-3 ${text}`}>
                  <Calendar className="size-4 text-indigo-700" /> Due: Dec 25, 2026 • 11:59 PM
                  <span className="rounded-lg bg-slate-200 px-3 py-1 font-semibold text-slate-600">Closed</span>
                </p>
              </div>
            </div>
            <div className={`w-full sm:w-80 ${card}`}>
              <p className={`flex items-center gap-3 font-semibold ${text}`}><Users className="size-6 text-indigo-700" /> {submitted} of {students.length} submitted</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-3 flex-1 rounded-full bg-indigo-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${percent}%` }} /></div>
                <b className={text}>{percent}%</b>
              </div>
            </div>
          </header>

          <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_calc(var(--u)*370)]">
            <section className={card}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Submissions ({students.length})</h2>
                <label className="flex h-11 w-full max-w-xs items-center gap-3 rounded-xl border-2 border-indigo-100 px-3 focus-within:border-indigo-500">
                  <Search className="size-5 text-indigo-700" />
                  <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                    placeholder="Search by student name or ID..." aria-label="Search submissions" className={`min-w-0 flex-1 outline-none ${text}`} />
                </label>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className={`w-full min-w-[640px] text-left ${text}`}>
                  <thead className="bg-indigo-100/70">
                    <tr className="h-12">
                      {["Student ID", "Name", "File Name", "Submitted At", "Status", "Action"].map((h) => <th key={h} className="px-3 font-semibold">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-100">
                    {rows.map((s) => (
                      <tr key={s.id} className="h-[max(52px,calc(var(--u)*68))]">
                        <td className="px-3 whitespace-nowrap">{s.id}</td>
                        <td className="px-3">{s.name}</td>
                        <td className="px-3">{s.file || "—"}</td>
                        <td className="px-3">{s.file ? "Dec 24, 2026 09:42 PM" : "—"}</td>
                        <td className="px-3">
                          <span className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-semibold ${s.file ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"}`}>
                            {s.file ? <Check className="size-4" /> : <CircleAlert className="size-4" />}
                            {s.file ? "Submitted" : "Missing"}
                          </span>
                        </td>
                        <td className="px-3">
                          <button disabled={!s.file} onClick={() => setViewing(s.file)}
                            className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-100 px-3 py-2 font-semibold text-indigo-700 disabled:cursor-default disabled:opacity-40">
                            <Eye className="size-4" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!rows.length && <tr><td colSpan={6} className="p-6 text-center">No students found.</td></tr>}
                  </tbody>
                </table>
              </div>
              {viewing && <p role="status" className="mt-2 text-sm">The preview of {viewing} will work once file storage is connected.</p>}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} className={square}><ChevronLeft className="size-4" /></button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <button key={n} onClick={() => setPage(n)} className={`${square} ${n === page ? "!bg-indigo-600 text-white" : ""}`}>{n}</button>
                  ))}
                  <button aria-label="Next page" disabled={page === pages} onClick={() => setPage(page + 1)} className={square}><ChevronRight className="size-4" /></button>
                </div>
                <p className={text}>Showing {found.length ? start + 1 : 0}–{start + rows.length} of {found.length}</p>
              </div>
            </section>

            <section className={card}>
              <h2 className="flex items-center gap-3 text-lg font-bold"><ShieldCheck className="size-9 fill-indigo-600 text-white" /> Plagiarism check</h2>
              <p className={`mt-2 text-[#474c84] ${text}`}>Compare submitted files for similarity using multiple processes.</p>

              <p className={`mt-5 font-semibold ${text}`}>Number of processes</p>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {[1, 2, 4, 8].map((n) => (
                  <button key={n} aria-pressed={processes === n} onClick={() => setProcesses(n)}
                    className={`h-11 cursor-pointer rounded-xl border font-bold ${processes === n ? "border-indigo-600 bg-indigo-600 text-white" : "border-indigo-100"}`}>{n}</button>
                ))}
              </div>

              <label className={`mt-5 flex justify-between font-semibold ${text}`} htmlFor="threshold">Similarity threshold <b>{threshold}%</b></label>
              <input id="threshold" type="range" min={0} max={100} step={5} value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))} className="mt-2 w-full accent-indigo-600" />

              <button onClick={check} className="mt-5 flex h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-linear-100 from-[#3b22d8] to-[#5a3cf0] font-semibold text-white shadow-lg hover:brightness-110">
                <Play className="size-5 fill-white" /> Check plagiarism
              </button>

              <h3 className={`mt-5 border-t border-indigo-100 pt-4 font-bold ${text}`}>Previous runs</h3>
              <ul className="divide-y divide-indigo-100">
                {runs.map((r, i) => (
                  <li key={i} className={`flex items-center gap-3 py-3 ${text}`}>
                    <Clock className="size-5 text-indigo-600" /> {r.processes} processes • {r.threshold}%
                    <span className="ml-auto text-[#6a6f9e]">{r.when}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}