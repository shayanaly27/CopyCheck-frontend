"use client";

import "@fontsource-variable/inter";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, CircleAlert, Clipboard, CodeXml, Copy, Info, Menu, SquareCheckBig, User } from "lucide-react";
import Sidebar from "@/components/Sidebar";

const names = ["Zainab Ali", "Ahmed Raza", "Ayesha Khan", "Hassan Bin Tariq", "Fatima Noor", "Danish Ali"];

// Same order as the results table: [student A, student B, similarity]
const pairs = [[0, 1, 92], [2, 3, 78], [4, 5, 57], [0, 2, 52], [1, 3, 48], [2, 4, 45], [3, 5, 41], [0, 5, 32], [1, 4, 28]];

// Sample code. Load each student's file from your backend later.
const code = `def multiply_matrices(A, B):
    n = len(A)
    result = [[0] * n for _ in range(n)]

    for i in range(n):
        for j in range(n):
            result[i][j] = 0
            for k in range(n):
                result[i][j] += A[i][k] * B[k][j]

    return result

if __name__ == '__main__':
    A = [[1, 2], [3, 4]]
    B = [[5, 6], [7, 8]]
    print(multiply_matrices(A, B))`;

const matches = [
  { from: 7, to: 9, score: 92 },
  { from: 13, to: 15, score: 95 },
  { from: 16, to: 16, score: 89 },
];

const card = "rounded-[16px] border border-indigo-100 bg-white/90 shadow-lg shadow-indigo-900/5";
const text = "text-[length:max(13px,calc(var(--u)*17))]";

function highlight(line: string) {
  return line.split(/('[^']*'|\b(?:def|for|in|if|return)\b|\b(?:len|range|print)\b)/).map((part, i) => {
    if (part.startsWith("'")) return <span key={i} className="text-rose-600">{part}</span>;
    if (/^(def|for|in|if|return|len|range|print)$/.test(part)) return <span key={i} className="text-indigo-700">{part}</span>;
    return part;
  });
}

function CodePanel({ student, match }: { student: number; match: (typeof matches)[number] }) {
  const [copied, setCopied] = useState(false);
  const title = `${names[student]} (2023-CS-00${student + 1})`;

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <section className={`${card} flex min-h-0 min-w-0 flex-col p-2`}>
      <div className="flex items-center gap-4 rounded-t-[12px] bg-indigo-50 px-4 py-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-indigo-100 text-indigo-700"><CodeXml className="size-5" /></span>
        <h2 className={`font-bold ${text}`}>{title}</h2>
        <button onClick={copy} className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-medium text-indigo-700">
          <Clipboard className="size-4" /> {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto py-3 font-mono text-[length:max(12px,calc(var(--u)*17))] leading-[1.75]">
        <div className="w-max min-w-full">
          {code.split("\n").map((line, i) => (
            <div key={i} className={`flex ${i + 1 >= match.from && i + 1 <= match.to ? "bg-rose-100" : ""}`}>
              <span className="w-12 shrink-0 border-r border-indigo-100 text-center text-indigo-400 select-none">{i + 1}</span>
              <code className="px-3 whitespace-pre">{highlight(line)}</code>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ComparePage() {
  const params = useParams();
  const rank = Math.min(Math.max(Number(params.pair) || 1, 1), pairs.length);
  const [a, b, score] = pairs[rank - 1];
  const [active, setActive] = useState(0);
  const [menu, setMenu] = useState(false);
  const base = `/teacher/results/${params.id}`;
  const tone = score >= 70 ? "border-rose-200 bg-rose-100 text-rose-600" : score >= 40 ? "border-amber-200 bg-amber-100 text-amber-700" : "border-emerald-200 bg-emerald-100 text-emerald-700";

  const person = (i: number) => (
    <div className={`${card} flex w-full items-center gap-5 px-6 py-3 sm:w-[calc(var(--u)*395)] max-lg:sm:w-auto`}>
      <span className="grid size-14 place-items-center rounded-full bg-indigo-100 text-indigo-700"><User className="size-7 fill-current" /></span>
      <div className={text}><b className="block">{names[i]}</b>(2023-CS-00{i + 1})</div>
    </div>
  );
  const nav = `flex h-12 items-center gap-3 rounded-[12px] border-2 border-indigo-200 px-6 font-semibold ${text}`;

  return (
    <div className="flex min-h-svh flex-col gap-[max(12px,calc(var(--u)*20))] bg-[#eeeefe] p-[max(12px,calc(var(--u)*22))] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:[--u:min(calc(100vw/1672),calc(100svh/941))]">
      <header className="flex flex-wrap items-center gap-5">
        <button onClick={() => setMenu(true)} aria-label="Open menu" className="grid size-12 cursor-pointer place-items-center rounded-[12px] bg-indigo-700 text-white"><Menu /></button>
        <span className="grid size-12 place-items-center rounded-[12px] bg-indigo-600 text-white"><SquareCheckBig /></span>
        <b className="text-xl">CopyCheck</b>
        <Link href={base} className={`ml-4 flex items-center gap-3 font-semibold text-indigo-700 ${text}`}><ArrowLeft className="size-5" /> Back to Results</Link>
      </header>

      <div className="flex flex-wrap items-center justify-center gap-[max(10px,calc(var(--u)*30))] border-b border-indigo-200 pb-[max(12px,calc(var(--u)*20))]">
        {person(a)}
        <p className={`flex items-center gap-4 rounded-full border-2 px-10 py-4 text-3xl font-extrabold ${tone}`}>
          <CircleAlert className="size-9" /> {score}% <span className="text-2xl">similar</span>
        </p>
        {person(b)}
        <div className="flex gap-3">
          {rank > 1 && <Link href={`${base}/compare/${rank - 1}`} className={`${nav} text-indigo-700`}><ArrowLeft className="size-5" /> Previous</Link>}
          {rank < pairs.length && <Link href={`${base}/compare/${rank + 1}`} className={`${nav} !border-indigo-700 bg-indigo-700 text-white`}>Next <ArrowRight className="size-5" /></Link>}
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-[max(10px,calc(var(--u)*18))] lg:grid-cols-[minmax(0,1fr)_calc(var(--u)*230)_minmax(0,1fr)]">
        <CodePanel student={a} match={matches[active]} />
        <aside className="space-y-2">
          <h2 className={`${card} flex items-center gap-4 p-4 font-bold ${text}`}><span className="grid size-10 place-items-center rounded-[10px] bg-indigo-600 text-white"><Copy className="size-5" /></span> Matches</h2>
          {matches.map((m, i) => (
            <button key={m.from} onClick={() => setActive(i)} aria-pressed={active === i}
              className={`flex w-full cursor-pointer items-center justify-between rounded-[14px] border p-4 text-left ${active === i ? "border-indigo-300 bg-indigo-200/70" : "border-indigo-100 bg-white/80"}`}>
              <span><b className="block">{m.from === m.to ? `Line ${m.from}` : `Lines ${m.from} – ${m.to}`}</b><small className="text-sm text-indigo-700">{m.score}% similarity</small></span>
              <ChevronRight className="size-5 text-indigo-700" />
            </button>
          ))}
        </aside>
        <CodePanel student={b} match={matches[active]} />
      </div>

      <p className={`flex items-center gap-4 rounded-[14px] border border-indigo-200 bg-indigo-100 px-8 py-4 font-semibold text-indigo-900 ${text}`}>
        <Info className="size-7 shrink-0 fill-indigo-600 text-white" /> A high score is a signal to review, not proof of copying.
      </p>

      {menu && (
        <div className="fixed inset-0 z-20 flex bg-black/30" onClick={() => setMenu(false)}>
          <div className="flex h-full w-72 flex-col [--u:1px] [&>aside]:flex-1" onClick={(e) => e.stopPropagation()}>
            <Sidebar />
          </div>
        </div>
      )}
    </div>
  );
}