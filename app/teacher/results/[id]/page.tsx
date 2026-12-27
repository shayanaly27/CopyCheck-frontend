"use client";

import "@fontsource-variable/inter";
import { useState } from "react";
import Link from "next/link";
import {
  ChartColumn,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock,
  Download,
  Flag,
  GraduationCap,
  Layers,
  Scale,
  Search,
  Settings,
  Star,
  TriangleAlert,
  Zap,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";

const s = [
  "Zainab Ali (2023-CS-001)",
  "Ahmed Raza (2023-CS-002)",
  "Ayesha Khan (2023-CS-003)",
  "Hassan Bin Tariq (2023-CS-004)",
  "Fatima Noor (2023-CS-005)",
  "Danish Ali (2023-CS-006)",
];

// Sample data: [student A, student B, similarity]. 7 pairs are 40% or higher.
const pairs = [
  [0, 1, 92],
  [2, 3, 78],
  [4, 5, 57],
  [0, 2, 52],
  [1, 3, 48],
  [2, 4, 45],
  [3, 5, 41],
  [0, 5, 32],
  [1, 4, 28],
].map(([a, b, score], i) => ({ rank: i + 1, a: s[a], b: s[b], score }));

const times = [
  { p: 1, t: 4.8 },
  { p: 2, t: 4.1 },
  { p: 4, t: 3.2 },
  { p: 8, t: 2.1 },
];

const stats = [
  {
    label: "Pairs Compared",
    value: "703",
    Icon: Layers,
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    label: "Flagged Pairs",
    value: "7",
    Icon: Flag,
    color: "bg-rose-100 text-rose-600",
  },
  {
    label: "Highest Similarity",
    value: "92%",
    Icon: Star,
    color: "bg-violet-100 text-violet-600",
  },
  {
    label: "Processes",
    value: "4",
    Icon: Settings,
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    label: "Run Time",
    value: "3.2 s",
    Icon: Zap,
    color: "bg-blue-100 text-blue-600",
  },
];

function risk(score: number) {
  if (score >= 70)
    return {
      label: "High Risk",
      Icon: CircleAlert,
      tone: "bg-rose-100 text-rose-700",
      bar: "bg-rose-500",
    };
  if (score >= 40)
    return {
      label: "Possible Match",
      Icon: TriangleAlert,
      tone: "bg-orange-100 text-orange-700",
      bar: "bg-amber-500",
    };
  return {
    label: "Low Similarity",
    Icon: CircleCheck,
    tone: "bg-emerald-100 text-emerald-700",
    bar: "bg-emerald-500",
  };
}

const card =
  "rounded-[16px] border border-indigo-100 bg-white/90 shadow-lg shadow-indigo-900/5";
const text = "text-[length:max(12px,calc(var(--spacing)*15))]";

export default function ResultsPage() {
  const [query, setQuery] = useState("");
  const [min, setMin] = useState(40);
  const shown = pairs.filter(
    (p) =>
      p.score >= min &&
      `${p.a} ${p.b}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  function exportCsv() {
    const rows = [
      ["Rank", "Student A", "Student B", "Similarity %"],
      ...shown.map((p) => [p.rank, p.a, p.b, p.score]),
    ];
    const url = URL.createObjectURL(
      new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "lab3-results.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[--spacing(20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] lg:[--spacing:var(--u)]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[--spacing(28)] lg:shadow-2xl">
        <Sidebar />

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto [scrollbar-gutter:stable] px-4 py-6 [--spacing:1px] lg:px-24 lg:py-26 lg:[--spacing:var(--u)]">
          <header className="flex flex-wrap items-start justify-between gap-16">
            <div className="pl-32">
              <nav className={`flex items-center gap-8 ${text}`}>
                Results <ChevronRight className="size-14" /> Lab 3: MPI Matrix
                Multiplication
              </nav>
              <h1 className="mt-10 flex flex-wrap items-center gap-22 text-[length:max(24px,calc(var(--spacing)*36))] leading-tight font-extrabold">
                Lab 3: MPI Matrix Multiplication
                <span
                  className={`rounded-[8px] bg-indigo-100 px-12 py-4 text-indigo-700 ${text}`}
                >
                  CS 401
                </span>
              </h1>
              <p className={`mt-6 text-[#33386f] ${text}`}>
                Plagiarism analysis results for this assignment.
              </p>
            </div>
            <GraduationCap className="hidden size-130 fill-indigo-500 text-indigo-700 xl:block" />
            <span
              className={`flex items-center gap-8 rounded-[16px] border border-indigo-200 px-18 py-16 font-semibold ${text}`}
            >
              <Clock className="size-18" /> Dec 25, 2026 • 11:59 PM
            </span>
          </header>

          <section className="mt-6 grid grid-cols-2 gap-14 lg:grid-cols-5">
            {stats.map(({ label, value, Icon, color }) => (
              <article
                key={label}
                className={`${card} flex min-h-110 flex-wrap items-center gap-18 p-18`}
              >
                <span
                  className={`grid size-[max(38px,calc(var(--spacing)*56))] place-items-center rounded-full ${color}`}
                >
                  <Icon className="size-[55%]" />
                </span>
                <div>
                  <p className={`font-semibold ${text}`}>{label}</p>
                  <strong className="text-[length:max(22px,calc(var(--spacing)*30))] font-extrabold">
                    {value}
                  </strong>
                </div>
              </article>
            ))}
          </section>

          <div className="mt-20 flex flex-wrap items-center gap-24">
            <label
              className={`${card} flex h-[max(42px,calc(var(--spacing)*46))] w-full items-center gap-16 px-22 sm:w-525`}
            >
              <Search className="size-20 shrink-0 text-indigo-700" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by student name..."
                aria-label="Search by student name"
                className={`min-w-0 flex-1 outline-none ${text}`}
              />
            </label>
            <label
              className={`flex flex-1 items-center gap-20 font-semibold ${text}`}
            >
              <span className="whitespace-nowrap">
                Minimum Similarity: {min}%
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={min}
                onChange={(e) => setMin(Number(e.target.value))}
                className="min-w-100 flex-1 accent-indigo-600"
              />
            </label>
            <button
              onClick={exportCsv}
              className={`flex h-[max(42px,calc(var(--spacing)*48))] cursor-pointer items-center gap-12 rounded-[12px] bg-indigo-700 px-24 font-semibold text-white hover:bg-indigo-600 ${text}`}
            >
              <Download className="size-20" /> Export CSV
            </button>
          </div>

          {/* The table scrolls inside its box, so the page stays still */}
          <section
            className={`${card} mt-22 max-h-286 overflow-auto max-lg:max-h-none`}
          >
            <table className={`w-full min-w-[760px] text-left ${text}`}>
              <thead className="sticky top-0 bg-[#e6e6fd]">
                <tr className="h-52">
                  {[
                    "#",
                    "Student A",
                    "Student B",
                    "Similarity",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th key={h} className="px-16 font-semibold first:pl-26">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100">
                {shown.map((p) => {
                  const r = risk(p.score);
                  return (
                    <tr key={p.rank} className="h-46">
                      <td className="pl-26 font-bold">{p.rank}</td>
                      <td className="px-16">{p.a}</td>
                      <td className="px-16">{p.b}</td>
                      <td className="px-16">
                        <div className="flex items-center gap-20">
                          <div className="h-11 w-150 rounded-full bg-indigo-100">
                            <div
                              className={`h-full rounded-full ${r.bar}`}
                              style={{ width: `${p.score}%` }}
                            />
                          </div>
                          <b>{p.score}%</b>
                        </div>
                      </td>
                      <td className="px-16">
                        <span
                          className={`inline-flex items-center gap-8 rounded-full px-12 py-4 font-semibold whitespace-nowrap ${r.tone}`}
                        >
                          <r.Icon className="size-16" />
                          {r.label}
                        </span>
                      </td>
                      <td className="px-16">
                        <Link
                          href={`/teacher/results/3/compare/${p.rank}`}
                          className="inline-flex items-center gap-8 rounded-[10px] bg-indigo-600 px-16 py-7 font-semibold text-white"
                        >
                          <Scale className="size-16" />
                          Compare
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {!shown.length && (
                  <tr>
                    <td colSpan={6} className="p-24 text-center">
                      No matching pairs.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          <section className={`${card} mt-22 p-20`}>
            <h2 className="flex items-center gap-20 text-[length:max(16px,calc(var(--spacing)*22))] font-bold">
              <ChartColumn className="size-24 text-indigo-600" /> Run time by
              Number of Processes
            </h2>
            <div
              className={`mt-28 flex h-170 items-end justify-around border-b-2 border-l-2 border-indigo-700 ${text}`}
            >
              {times.map(({ p, t }) => (
                <div
                  key={p}
                  className="flex h-full w-1/8 flex-col items-center justify-end"
                >
                  <b className="mb-4 rounded-[8px] bg-indigo-100 px-10 whitespace-nowrap">
                    {t} s
                  </b>
                  <div
                    className="w-full rounded-t-[6px] bg-linear-180 from-[#5a4cf5] to-[#3b27d0]"
                    style={{ height: `${(t / 5.5) * 100}%` }}
                  />
                </div>
              ))}
            </div>
            <div className={`mt-6 flex justify-around font-semibold ${text}`}>
              {times.map(({ p }) => (
                <span key={p}>{p}</span>
              ))}
            </div>
            <p className={`text-center font-bold ${text}`}>
              Number of Processes
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}
