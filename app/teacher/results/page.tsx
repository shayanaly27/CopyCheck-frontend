"use client";

import "@fontsource-variable/inter";
import Link from "next/link";
import {
  ArrowDown, ArrowRight, ArrowUp, Calendar, ChartColumn, CircleAlert, CircleCheck, Clock, Database,
  FileSearch, FlaskConical, GraduationCap, Layers, Network, Play, ShieldCheck, Users,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";

const stats = [
  { label: "Total Assignments", value: "3", Icon: Layers, color: "bg-indigo-100 text-indigo-600" },
  { label: "Total Flagged Pairs", value: "7", Icon: Users, color: "bg-blue-100 text-blue-600", change: "+2", Arrow: ArrowUp, tone: "bg-rose-100 text-rose-600" },
  { label: "Average Similarity", value: "48%", Icon: CircleCheck, color: "bg-emerald-100 text-emerald-600", change: "-6%", Arrow: ArrowDown, tone: "bg-emerald-100 text-emerald-700" },
  { label: "Total Analysis Time", value: "8.5 s", Icon: Clock, color: "bg-blue-100 text-blue-600" },
];

const results = [
  { id: 3, title: "Lab 3: MPI Matrix Multiplication", code: "CS 401", date: "Dec 25, 2026", done: true, Icon: Network, color: "bg-orange-100 text-orange-600" },
  { id: 4, title: "Database Schema Design", code: "CS 315", date: "Dec 21, 2026", done: false, Icon: Database, color: "bg-blue-100 text-blue-600" },
  { id: 2, title: "Midterm Lab Report", code: "CS 204", date: "Dec 29, 2026", done: false, Icon: FlaskConical, color: "bg-emerald-100 text-emerald-600" },
];

const card = "relative overflow-hidden rounded-[calc(var(--u)*20)] border bg-white/90 shadow-lg shadow-indigo-900/5";
const text = "text-[length:max(13px,calc(var(--u)*17))]";
const button = `${text} mt-[calc(var(--u)*18)] flex h-[max(42px,calc(var(--u)*52))] items-center justify-center gap-3 rounded-[12px] font-bold`;

function Wave() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 w-full fill-indigo-500" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M90 60C160 15 200 55 300 5V60Z" opacity=".1" />
    </svg>
  );
}

export default function ResultsPage() {
  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[--spacing(20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] lg:[--spacing:var(--u)]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[--spacing(28)] lg:shadow-2xl">
        <Sidebar />

        <main className="relative isolate min-h-0 min-w-0 flex-1 overflow-y-auto [scrollbar-gutter:stable] px-4 py-6 lg:px-[calc(var(--u)*42)] lg:py-[calc(var(--u)*40)]">
          <svg className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-1/3 w-full" viewBox="0 0 1400 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M520 300C700 130 850 260 1000 120S1250 90 1400 130V0H900C750 60 650 200 520 300Z" fill="#b9b7f9" opacity=".45" />
          </svg>
          <div className="pointer-events-none absolute top-[calc(var(--u)*25)] right-[calc(var(--u)*90)] hidden items-end gap-3 text-indigo-500 xl:flex" aria-hidden="true">
            <FileSearch className="size-[calc(var(--u)*195)] fill-indigo-100 stroke-1" />
            <ShieldCheck className="mb-[calc(var(--u)*60)] size-[calc(var(--u)*100)] fill-indigo-600 text-white" />
          </div>

          <span className={`inline-flex items-center gap-2 rounded-[10px] bg-indigo-200/70 px-3 py-1.5 font-bold text-indigo-800 ${text}`}>
            <Users className="size-5" /> Instructor Portal
          </span>
          <h1 className="mt-2 text-[length:max(32px,calc(var(--u)*52))] leading-tight font-extrabold">Results</h1>
          <p className="text-[length:max(14px,calc(var(--u)*21))] text-[#33386f]">View plagiarism analysis results for your assignments.</p>

          <section className="mt-[calc(var(--u)*32)] grid grid-cols-2 gap-[calc(var(--u)*20)] max-lg:mt-6 max-lg:gap-3 lg:grid-cols-4">
            {stats.map(({ Icon, Arrow, ...s }) => (
              <article key={s.label} className={`${card} flex min-h-[calc(var(--u)*118)] flex-wrap items-center gap-[calc(var(--u)*20)] border-white p-[max(14px,calc(var(--u)*20))]`}>
                <Wave />
                <span className={`grid size-[max(42px,calc(var(--u)*75))] place-items-center rounded-[14px] ${s.color}`}><Icon className="size-[52%]" /></span>
                <div className="relative">
                  <p className={`font-semibold ${text}`}>{s.label}</p>
                  <strong className="text-[length:max(24px,calc(var(--u)*34))] font-extrabold">{s.value}</strong>
                </div>
                {Arrow && (
                  <span className={`relative ml-auto flex items-center gap-1 self-end rounded-full px-3 py-1 font-bold ${text} ${s.tone}`}><Arrow className="size-4" />{s.change}</span>
                )}
              </article>
            ))}
          </section>

          <section className="mt-[calc(var(--u)*46)] grid gap-[calc(var(--u)*22)] max-lg:mt-6 max-lg:gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results.map(({ Icon, ...r }) => (
              <article key={r.id} className={`${card} flex flex-col border-indigo-100 p-[max(18px,calc(var(--u)*26))]`}>
                <Wave />
                <div className="flex items-start justify-between">
                  <span className={`grid size-[max(52px,calc(var(--u)*74))] place-items-center rounded-[16px] ${r.color}`}><Icon className="size-[55%]" /></span>
                  <span className={`flex items-center gap-2 rounded-full px-4 py-2 font-bold ${text} ${r.done ? "bg-emerald-100 text-emerald-800" : "bg-slate-200/80 text-slate-700"}`}>
                    {r.done ? <CircleCheck className="size-5" /> : <Clock className="size-5" />}{r.done ? "Completed" : "Not checked"}
                  </span>
                </div>
                <h2 className="mt-[calc(var(--u)*18)] text-[length:max(17px,calc(var(--u)*24))] leading-snug font-extrabold">{r.title}</h2>
                <p className={`flex items-center gap-2 border-b border-indigo-100 pb-3 font-semibold text-indigo-700 ${text}`}><GraduationCap className="size-5" /> {r.code}</p>
                <p className={`mt-3 flex items-center gap-3 ${text}`}><Calendar className="size-5 text-indigo-700" /> {r.date} • 11:59 PM</p>

                <div className={`mt-[calc(var(--u)*16)] grid min-h-[calc(var(--u)*78)] grid-cols-2 items-center divide-x rounded-[14px] py-3 text-center ${text} ${r.done ? "divide-rose-300 bg-rose-50 text-rose-600" : "divide-indigo-200 bg-indigo-50 text-[#33386f]"}`}>
                  {r.done ? (
                    <>
                      <p className="flex items-center justify-center gap-2 font-bold"><CircleAlert className="size-7 fill-rose-600 text-white" /> 7 Flagged Pairs</p>
                      <p className="text-[#0e1248]">Highest Similarity<b className="block text-2xl text-rose-600">92%</b></p>
                    </>
                  ) : (
                    <>
                      <p><b className="block">—</b>Flagged Pairs</p>
                      <p><b className="block">—</b>Highest Similarity</p>
                    </>
                  )}
                </div>

                {r.done ? (
                  <Link href={`/teacher/results/${r.id}`} className={`${button} relative bg-indigo-700 text-white hover:bg-indigo-600`}>
                    <ChartColumn className="size-5" /> View results <ArrowRight className="size-5" />
                  </Link>
                ) : (
                  <Link href={`/teacher/assignments/${r.id}`} className={`${button} relative border-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50`}>
                    <Play className="size-5 fill-current" /> Run check <ArrowRight className="size-5" />
                  </Link>
                )}
              </article>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}