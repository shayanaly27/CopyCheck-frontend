"use client";

import "@fontsource-variable/inter";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUp, BookOpen, Calendar, Check, CircleCheck, Clock, Database, FileText, FlaskConical,
  FolderOpen, LayoutGrid, List, Network, Plus, Rocket, Search, Users,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";

const assignments = [
  { id: 1, title: "Research Essay: AI Ethics", code: "CS 301", due: "Jan 4, 2027", done: 38, total: 40, status: "Open", Icon: FileText, color: "bg-indigo-100 text-indigo-600", bar: "bg-indigo-600" },
  { id: 2, title: "Midterm Lab Report", code: "CS 204", due: "Dec 29, 2026", done: 34, total: 36, status: "Open", Icon: FlaskConical, color: "bg-emerald-100 text-emerald-600", bar: "bg-emerald-600" },
  { id: 3, title: "Lab 3: MPI Matrix Multiplication", code: "CS 401", due: "Dec 25, 2026", done: 38, total: 40, status: "Checked", Icon: Network, color: "bg-orange-100 text-orange-600", bar: "bg-indigo-600" },
  { id: 4, title: "Database Schema Design", code: "CS 315", due: "Dec 20, 2026", done: 36, total: 36, status: "Checked", Icon: Database, color: "bg-blue-100 text-blue-600", bar: "bg-emerald-600" },
  { id: 5, title: "Literature Review Draft", code: "CS 301", due: "Dec 15, 2026", done: 40, total: 40, status: "Closed", Icon: BookOpen, color: "bg-teal-100 text-teal-600", bar: "bg-slate-400" },
];

const tone: Record<string, string> = {
  Open: "bg-emerald-100 text-emerald-800",
  Checked: "bg-blue-100 text-blue-700",
  Closed: "bg-slate-200 text-slate-600",
};

const stats = [
  { label: "Total Assignments", value: 5, change: "+1", Icon: FileText, chip: "bg-indigo-100", text: "text-indigo-600", edge: "border-indigo-200" },
  { label: "Open", value: 2, change: "+1", Icon: FolderOpen, chip: "bg-blue-100", text: "text-blue-600", edge: "border-blue-200" },
  { label: "Closed", value: 1, change: "+0", Icon: CircleCheck, chip: "bg-emerald-100", text: "text-emerald-600", edge: "border-emerald-200" },
  { label: "Checked", value: 2, change: "+0", Icon: CircleCheck, chip: "bg-orange-100", text: "text-orange-600", edge: "border-orange-200" },
];

const card = "rounded-18 border border-indigo-100 bg-white/90 shadow-lg shadow-indigo-900/5";
const small = "text-[length:max(12px,calc(var(--spacing)*15))]";
const control = `${small} h-[max(40px,calc(var(--spacing)*46))] rounded-xl border border-indigo-100 bg-white/80 px-3 font-semibold outline-indigo-500`;

export default function AssignmentsPage() {
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All Classes");
  const [status, setStatus] = useState("All Statuses");
  const [view, setView] = useState("grid");

  const shown = assignments.filter((a) =>
    (course === "All Classes" || a.code === course) &&
    (status === "All Statuses" || a.status === status) &&
    `${a.title} ${a.code}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="h-svh overflow-hidden bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:p-[--spacing(20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] lg:[--spacing:var(--u)]">
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:flex-row lg:rounded-[--spacing(28)] lg:shadow-2xl">
        <Sidebar />

        <main className="relative isolate min-h-0 min-w-0 flex-1 overflow-y-auto [scrollbar-gutter:stable] px-4 py-6 [--spacing:1px] lg:px-44 lg:py-40 lg:[--spacing:var(--u)]">
          <svg className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-240 w-full" viewBox="0 0 1450 240" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0H1450V150C1250 250 1100 120 900 180S600 20 320 20S60 30 0 90Z" fill="#c9c8fb" opacity=".55" />
            <path d="M620 0C700 190 920 230 1100 150S1350 0 1450 40V0Z" fill="#a9a6f7" opacity=".4" />
          </svg>

          <header className="flex flex-wrap items-start justify-between gap-16">
            <div>
              <span className={`rounded-8 bg-indigo-200/70 px-14 py-5 font-bold text-indigo-700 ${small}`}>Instructor Portal</span>
              <h1 className="mt-8 text-[length:max(30px,calc(var(--spacing)*50))] leading-tight font-extrabold">Assignments</h1>
              <p className="text-[length:max(14px,calc(var(--spacing)*19))] text-[#33386f]">Create, manage and track your assignments with ease.</p>
            </div>
            <svg className="hidden w-270 xl:block" viewBox="0 0 270 180" aria-hidden="true">
              <rect x="20" y="138" width="235" height="36" rx="7" fill="#5a52d8" /><rect x="30" y="144" width="210" height="22" fill="#eeeefd" />
              <rect x="38" y="102" width="205" height="36" rx="7" fill="#7771ea" /><rect x="48" y="108" width="182" height="22" fill="#eeeefd" />
              <path d="M85 45v52c25 16 80 16 105 0V45Z" fill="#1d1a6e" />
              <path d="M50 32L138 2l90 30-90 34Z" fill="#2f2b99" />
              <path d="M205 40v45l-8 18h18l-8-18" stroke="#2f2b99" strokeWidth="4" fill="#2f2b99" />
            </svg>
            <Link href="/teacher/assignments/new" className="flex h-[max(42px,calc(var(--spacing)*56))] items-center gap-12 rounded-14 bg-linear-100 from-[#3b22d8] to-[#5a3cf0] px-24 font-semibold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110">
              <Plus className="size-20" /> <span className={small}>New Assignment</span>
            </Link>
          </header>

          <section className="mt-10 grid shrink-0 grid-cols-2 gap-[--spacing(16)] lg:grid-cols-4">
            {stats.map(({ Icon, ...s }) => (
              <article key={s.label} className={`relative flex flex-col gap-[--spacing(14)] overflow-hidden rounded-[--spacing(22)] border bg-white p-[--spacing(22)] pb-8 shadow-lg shadow-indigo-900/5 lg:h-[--spacing(138)] lg:flex-row lg:pb-0 ${s.edge}`}>
                <svg className={`absolute inset-x-0 bottom-0 h-3/5 w-full fill-current ${s.text}`} viewBox="0 0 240 90" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M10 90C70 70 110 80 150 50S210 25 240 5V90Z" opacity=".1" />
                  <path d="M40 90C100 68 130 90 175 62S220 45 240 35V90Z" opacity=".12" />
                </svg>
                <span className={`relative grid size-[max(40px,--spacing(56))] shrink-0 place-items-center rounded-[--spacing(14)] ${s.chip} ${s.text}`}>
                  <Icon className="size-[58%] stroke-[2.4]" />
                </span>
                <div className="relative lg:pt-[--spacing(14)]">
                  <p className="text-[length:max(12px,--spacing(15))] font-medium whitespace-nowrap">{s.label}</p>
                  <strong className="text-[length:max(26px,--spacing(36))] font-extrabold">{s.value}</strong>
                </div>
                <em className={`absolute right-[--spacing(16)] bottom-[--spacing(12)] flex items-center gap-1 text-[length:max(12px,--spacing(16))] font-bold not-italic ${s.text}`}>
                  <ArrowUp className="size-4 stroke-3" /> {s.change}
                </em>
              </article>
            ))}
          </section>

          <div className="mt-24 flex flex-wrap items-center gap-16">
            <label className={`${control} mr-auto flex w-full items-center gap-12 sm:w-525`}>
              <Search className="size-20 shrink-0 text-indigo-700" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, class or course code..." aria-label="Search assignments" className="min-w-0 flex-1 font-normal outline-none" />
            </label>
            <select aria-label="Filter by class" value={course} onChange={(e) => setCourse(e.target.value)} className={control}>
              {["All Classes", "CS 204", "CS 301", "CS 315", "CS 401"].map((o) => <option key={o}>{o}</option>)}
            </select>
            <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className={control}>
              {["All Statuses", "Open", "Closed", "Checked"].map((o) => <option key={o}>{o}</option>)}
            </select>
            <div className={`${control} flex items-center !px-0`}>
              {[["grid", LayoutGrid], ["list", List]].map(([name, Icon]) => {
                const I = Icon as typeof List;
                return (
                  <button key={name as string} onClick={() => setView(name as string)} aria-label={`${name} view`} aria-pressed={view === name}
                    className={`grid h-full w-54 min-w-40 cursor-pointer place-items-center rounded-xl ${view === name ? "bg-indigo-700 text-white" : ""}`}><I className="size-20" /></button>
                );
              })}
            </div>
          </div>

          <section className={`mt-24 grid gap-16 ${view === "grid" ? "md:grid-cols-2 xl:grid-cols-3" : ""}`}>
            {shown.map(({ Icon, ...a }) => {
              const percent = Math.round((a.done / a.total) * 100);
              return (
                <article key={a.id} className={`${card} p-22`}>
                  <div className="flex items-start gap-18 border-b border-indigo-100 pb-10">
                    <span className={`grid size-[max(40px,calc(var(--spacing)*62))] shrink-0 place-items-center rounded-14 ${a.color}`}><Icon className="size-[55%]" /></span>
                    <div className="min-w-0 flex-1 pt-4">
                      <h2 className="text-[length:max(14px,calc(var(--spacing)*17))] leading-tight font-bold">{a.title}</h2>
                      <p className={`mt-6 font-semibold text-indigo-700 ${small}`}>{a.code}</p>
                    </div>
                    <span className={`flex items-center gap-6 rounded-10 px-10 py-5 font-bold ${small} ${tone[a.status]}`}>
                      {a.status === "Checked" ? <Check className="size-14" /> : <i className="size-8 rounded-full bg-current" />}{a.status}
                    </span>
                  </div>
                  <p className={`mt-14 flex flex-wrap items-center gap-8 text-[#33386f] ${small}`}>
                    <Calendar className="size-18" /> Due {a.due} <Clock className="ml-16 size-18" /> 11:59 PM
                  </p>
                  <div className="mt-20 flex items-end gap-16">
                    <div className="flex-1">
                      <p className={`flex items-center gap-10 ${small}`}><Users className="size-18" /> {a.done} / {a.total} submissions</p>
                      <div className="mt-8 flex items-center gap-12">
                        <div className="h-10 flex-1 rounded-full bg-indigo-100"><div className={`h-full rounded-full ${a.bar}`} style={{ width: `${percent}%` }} /></div>
                        <b className={small}>{percent}%</b>
                      </div>
                    </div>
                    <Link href={`/teacher/assignments/${a.id}`} className={`flex h-[max(40px,calc(var(--spacing)*58))] items-center gap-10 rounded-14 bg-indigo-100 px-22 font-bold text-indigo-700 hover:bg-indigo-200 ${small}`}>
                      View <ArrowRight className="size-18" />
                    </Link>
                  </div>
                </article>
              );
            })}
            {view === "grid" && (
              <aside className="flex flex-col items-center justify-center rounded-18 border border-indigo-200 bg-indigo-200/50 p-20 text-center">
                <Rocket className="size-44 fill-indigo-500 text-indigo-600" />
                <h3 className="mt-10 text-[length:max(16px,calc(var(--spacing)*21))] font-extrabold">Stay Organized!</h3>
                <p className={`max-w-270 text-[#33386f] ${small}`}>Track submissions, check for plagiarism and manage your assignments efficiently.</p>
              </aside>
            )}
          </section>
          {!shown.length && <p className={`${card} mt-16 p-24 text-center`}>No assignments match your search.</p>}
        </main>
      </div>
    </div>
  );
}