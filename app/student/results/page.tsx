"use client";

import { useState } from "react";
import {
  ArrowRight, ChartColumn, Check, CircleCheck, Clock, CodeXml, Eye, FileCheck, FileText,
  Laptop, Network, Percent, ShieldCheck, Sparkles, Trophy, User, X,
} from "lucide-react";
import StudentShell from "@/components/StudentShell";
import { StudentProfileTrigger } from "@/components/StudentProfile";

const results = [
  { id: 4, title: "Database Schema Design", code: "CS 315", submitted: "Dec 19, 2026", score: 18, Icon: CodeXml },
  { id: 5, title: "Sorting Algorithms", code: "CS 204", submitted: "Dec 10, 2026", score: 46, Icon: Network },
  { id: 6, title: "HTML Portfolio", code: "CS 315", submitted: "Dec 2, 2026", score: null, Icon: Laptop },
];

type StudentResult = (typeof results)[number];

type ResultStatus = {
  label: string;
  tone: string;
  bar: string;
  Icon: typeof CircleCheck;
};

function getStatus(score: number | null): ResultStatus {
  if (score === null) return { label: "Pending", tone: "bg-slate-100 text-slate-600", bar: "bg-slate-300", Icon: Clock };
  if (score >= 40) return { label: "Under review", tone: "bg-amber-100 text-amber-800", bar: "bg-amber-500", Icon: Clock };
  return { label: "Checked", tone: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500", Icon: CircleCheck };
}

const stats = [
  { label: "Total Submissions", value: String(results.length), Icon: FileText, color: "bg-blue-100 text-blue-600", edge: "border-blue-200", wave: "text-blue-600" },
  { label: "Checked", value: String(results.filter((r) => r.score !== null).length), Icon: FileCheck, color: "bg-emerald-100 text-emerald-600", edge: "border-emerald-200", wave: "text-emerald-600" },
  { label: "Average Similarity", value: `${Math.round(results.reduce((sum, r) => sum + (r.score ?? 0), 0) / results.filter((r) => r.score !== null).length)}%`, Icon: Percent, color: "bg-violet-100 text-violet-600", edge: "border-violet-200", wave: "text-violet-600" },
  { label: "Total Analysis Time", value: "8.5 s", Icon: Clock, color: "bg-blue-100 text-blue-600", edge: "border-blue-200", wave: "text-blue-600" },
];

const filters = ["All Submissions", "Checked", "Under review", "Pending"];

export default function StudentResultsPage() {
  const [filter, setFilter] = useState("All Submissions");
  const [selectedReport, setSelectedReport] = useState<StudentResult | null>(null);
  const visibleResults = results.filter((result) => {
    if (filter === "Checked") return result.score !== null && result.score < 40;
    if (filter === "Under review") return result.score !== null && result.score >= 40;
    if (filter === "Pending") return result.score === null;
    return true;
  });

  return (
    <StudentShell>
      <>
      <div className="relative isolate min-h-full">
        <svg className="pointer-events-none absolute inset-x-[-40px] top-[-40px] -z-10 h-64 w-[calc(100%+80px)]" viewBox="0 0 1400 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M520 300C700 130 850 260 1000 120S1250 90 1400 130V0H900C750 60 650 200 520 300Z" fill="#b9b7f9" opacity=".4" />
          <path d="M800 0C900 150 1020 230 1170 140S1320 90 1400 100V0Z" fill="#aaa6f7" opacity=".25" />
        </svg>

        <div className="relative flex min-h-44 flex-wrap items-start justify-between gap-5">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-200/70 px-4 py-2 text-[length:max(12px,calc(var(--u)*15))] font-bold text-indigo-800">
              <ChartColumn className="size-4" /> Student Portal
            </span>
            <h1 className="mt-4 text-[length:max(24px,calc(var(--u)*36))] font-extrabold tracking-tight">My Results</h1>
            <p className="mt-1 text-[length:max(13px,calc(var(--u)*19))] text-indigo-900">
              View your originality checks for submitted assignments.
            </p>
          </div>

          <StudentProfileTrigger className="relative z-10 flex cursor-pointer items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-4 py-2.5 text-[length:max(12px,calc(var(--u)*15))] font-semibold shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
            <User className="size-4 fill-indigo-600 text-indigo-600" /> Ali Khan
          </StudentProfileTrigger>

          <div className="pointer-events-none absolute top-0 right-[14%] hidden h-40 w-80 items-center justify-center xl:flex" aria-hidden="true">
            <span className="absolute size-36 rounded-full bg-indigo-300/30 blur-2xl" />
            <span className="relative grid h-32 w-24 place-items-center rounded-2xl border-4 border-white bg-linear-160 from-white to-indigo-100 shadow-xl shadow-indigo-900/15">
              <FileSearchIllustration />
            </span>
            <span className="absolute right-10 bottom-5 grid size-20 place-items-center rounded-full bg-indigo-600 text-white shadow-xl shadow-indigo-700/30">
              <ShieldCheck className="size-12 fill-indigo-500 stroke-white" />
            </span>
            <Sparkles className="absolute top-3 left-10 size-5 text-indigo-500" />
            <Sparkles className="absolute right-3 top-12 size-4 text-violet-500" />
          </div>
        </div>

        <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4" aria-label="Results summary">
          {stats.map(({ label, value, Icon, color, edge, wave }) => (
            <article key={label} className={`relative flex min-h-24 items-center gap-3 overflow-hidden rounded-2xl border bg-white/90 p-4 shadow-lg shadow-indigo-900/5 sm:gap-4 sm:p-5 ${edge}`}>
              <svg className={`pointer-events-none absolute inset-x-0 bottom-0 h-3/5 w-full fill-current ${wave}`} viewBox="0 0 240 90" preserveAspectRatio="none" aria-hidden="true">
                <path d="M10 90C70 70 110 80 150 50S210 25 240 5V90Z" opacity=".09" />
                <path d="M40 90C100 68 130 90 175 62S220 45 240 35V90Z" opacity=".1" />
              </svg>
              <span className={`relative grid size-11 shrink-0 place-items-center rounded-2xl sm:size-14 ${color}`}>
                <Icon className="size-6 sm:size-7" strokeWidth={2.4} />
              </span>
              <div className="relative min-w-0">
                <p className="text-[length:max(11px,calc(var(--u)*14))] font-semibold leading-tight">{label}</p>
                <strong className="text-[length:max(22px,calc(var(--u)*32))] font-extrabold leading-tight">{value}</strong>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-5 overflow-hidden rounded-[22px] border border-indigo-100 bg-white/90 shadow-xl shadow-indigo-900/5">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 px-4 py-4 sm:px-5">
            <h2 className="flex items-center gap-3 text-[length:max(16px,calc(var(--u)*21))] font-extrabold">
              <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white"><Check className="size-5 stroke-[3]" /></span>
              Your Results
            </h2>
            <label className="sr-only" htmlFor="result-filter">Filter submissions</label>
            <select id="result-filter" value={filter} onChange={(event) => setFilter(event.target.value)}
              className="h-10 cursor-pointer rounded-full border border-indigo-100 bg-indigo-50/80 px-4 text-[length:max(12px,calc(var(--u)*14))] font-semibold text-indigo-900 outline-indigo-500">
              {filters.map((option) => <option key={option}>{option}</option>)}
            </select>
          </header>

          <div className="divide-y divide-indigo-100 px-4 sm:px-5">
            {visibleResults.map(({ Icon, ...result }) => {
              const current = getStatus(result.score);
              return (
                <article key={result.id} className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1.5fr)_auto_minmax(160px,1fr)_auto] sm:items-center sm:gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-indigo-100 text-indigo-700 sm:size-14">
                      <Icon className="size-6 sm:size-7" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-[length:max(14px,calc(var(--u)*17))] font-bold">{result.title}</h3>
                      <p className="mt-1 text-[length:max(12px,calc(var(--u)*14))] text-indigo-800">
                        {result.code} <span className="text-indigo-300">•</span> Submitted {result.submitted}
                      </p>
                    </div>
                  </div>

                  <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-[length:max(12px,calc(var(--u)*14))] font-bold ${current.tone}`}>
                    <current.Icon className="size-4" /> {current.label}
                  </span>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-[length:max(12px,calc(var(--u)*14))]">
                      <span className="font-medium text-indigo-800">Similarity</span>
                      <strong className="text-[length:max(17px,calc(var(--u)*22))] font-extrabold">
                        {result.score === null ? "—" : `${result.score}%`}
                      </strong>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-indigo-100">
                      <div className={`h-full rounded-full transition-[width] duration-500 ${current.bar}`} style={{ width: `${result.score ?? 0}%` }} />
                    </div>
                  </div>

                  <button type="button" onClick={() => setSelectedReport({ ...result, Icon })}
                    aria-label={`View report for ${result.title}`}
                    className="flex h-10 w-fit items-center justify-center gap-2 rounded-full border border-indigo-300 bg-white px-4 text-[length:max(12px,calc(var(--u)*14))] font-bold text-indigo-700 transition hover:border-indigo-500 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                    <Eye className="size-4" /> View Report <ArrowRight className="size-4" />
                  </button>
                </article>
              );
            })}
            {!visibleResults.length && (
              <p className="py-10 text-center text-[length:max(13px,calc(var(--u)*16))] text-indigo-800">No submissions match this filter.</p>
            )}
          </div>
        </section>

        <section className="relative mt-5 flex min-h-28 items-center gap-4 overflow-hidden rounded-[22px] border border-indigo-200 bg-linear-100 from-[#eeedff] via-[#dfddff] to-[#d4d1ff] px-5 py-5 sm:gap-6 sm:px-7">
          <svg className="pointer-events-none absolute inset-y-0 right-0 h-full w-2/5" viewBox="0 0 460 130" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 130C100 80 160 110 250 55S370 35 460 0V130Z" fill="#7770eb" opacity=".2" />
            <path d="M100 130C190 100 250 120 330 75S420 50 460 42V130Z" fill="#5749e4" opacity=".25" />
            <path d="M390 60V18M390 18L430 30L390 43Z" fill="#4034cf" />
          </svg>
          <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-2xl bg-white/70 text-indigo-600 shadow-md sm:size-16">
            <TrophyIllustration />
          </span>
          <span className="relative z-10 hidden h-14 w-px bg-indigo-300 sm:block" />
          <div className="relative z-10">
            <h2 className="text-[length:max(15px,calc(var(--u)*20))] font-extrabold">Keep up the good work!</h2>
            <p className="mt-1 max-w-2xl text-[length:max(12px,calc(var(--u)*15))] text-indigo-900">
              Similarity is a signal, not proof. Your teacher reviews flagged work, and your academic integrity matters.
            </p>
          </div>
        </section>
      </div>
      {selectedReport && <ReportDialog result={selectedReport} onClose={() => setSelectedReport(null)} />}
      </>
    </StudentShell>
  );
}

function ReportDialog({ result, onClose }: { result: StudentResult; onClose: () => void }) {
  const current = getStatus(result.score);
  const AssignmentIcon = result.Icon;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#0b1042]/45 p-4 backdrop-blur-sm" onClick={onClose}>
      <section role="dialog" aria-modal="true" aria-labelledby="report-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl shadow-indigo-950/30">
        <header className="flex items-start gap-4 border-b border-indigo-100 bg-linear-100 from-indigo-50 to-white p-5 sm:p-6">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-indigo-100 text-indigo-700">
            <AssignmentIcon className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-indigo-600">Originality report</p>
            <h2 id="report-title" className="mt-1 text-lg font-extrabold leading-tight">{result.title}</h2>
            <p className="mt-1 text-sm text-indigo-800">{result.code} · Submitted {result.submitted}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close report"
            className="grid size-9 shrink-0 place-items-center rounded-full text-indigo-700 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-indigo-600">
            <X className="size-5" />
          </button>
        </header>

        <div className="space-y-5 p-5 sm:p-6">
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold ${current.tone}`}>
            <current.Icon className="size-4" /> {current.label}
          </span>

          {result.score === null ? (
            <p className="rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              This submission is waiting for an originality check. Your report will be available when the analysis is complete.
            </p>
          ) : (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">
              <div className="flex items-end justify-between gap-4">
                <p className="text-sm font-semibold text-indigo-900">Similarity score</p>
                <strong className="text-4xl font-extrabold text-indigo-950">{result.score}%</strong>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-indigo-100">
                <div className={`h-full rounded-full ${current.bar}`} style={{ width: `${result.score}%` }} />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-indigo-900">
                A similarity score is not proof of copying. Your teacher reviews flagged work in context.
              </p>
            </div>
          )}

          <button type="button" onClick={onClose}
            className="flex h-11 w-full items-center justify-center rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white transition hover:bg-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
            Done
          </button>
        </div>
      </section>
    </div>
  );
}

function FileSearchIllustration() {
  return (
    <span className="relative grid h-24 w-16 content-start gap-2 rounded-lg border border-indigo-200 bg-white p-3 shadow-inner">
      <i className="h-2 rounded-full bg-indigo-300" />
      <i className="h-2 w-4/5 rounded-full bg-indigo-200" />
      <i className="h-2 w-3/5 rounded-full bg-indigo-200" />
      <span className="absolute -right-7 bottom-1 grid size-12 place-items-center rounded-full border-[5px] border-indigo-700 bg-white/80 text-indigo-700 shadow-lg">
        <span className="absolute -bottom-3 -right-2 h-5 w-1.5 rotate-[-40deg] rounded-full bg-indigo-700" />
      </span>
    </span>
  );
}

function TrophyIllustration() {
  return <Trophy className="size-9 fill-indigo-600 text-white sm:size-10" />;
}
