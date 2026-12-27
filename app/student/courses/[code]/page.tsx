"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ChevronLeft, FileText } from "lucide-react";
import StudentShell from "@/components/StudentShell";
import { assignments, courses } from "@/lib/student-data";

export default function CoursePage() {
  const code = decodeURIComponent(String(useParams().code));
  const [tab, setTab] = useState("To Do");
  const mine = assignments.filter((a) => a.code === code);
  const shown = mine.filter((a) => a.status === tab);

  return (
    <StudentShell>
      <Link href="/student" className="flex items-center gap-1 font-semibold text-indigo-700"><ChevronLeft className="size-5" /> My Courses</Link>
      <h1 className="mt-3 text-3xl font-extrabold">{courses.find((c) => c.code === code)?.name ?? code}</h1>
      <p className="font-semibold text-indigo-700">{code}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        {["To Do", "Submitted", "Missed"].map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}
            className={`cursor-pointer rounded-full border border-indigo-200 px-6 py-3 font-semibold ${tab === t ? "bg-indigo-700 text-white" : "bg-white/70"}`}>
            {t} ({mine.filter((a) => a.status === t).length})
          </button>
        ))}
      </div>

      <section className="mt-5 space-y-4">
        {shown.map((a) => (
          <article key={a.id} className="flex flex-wrap items-center gap-5 rounded-[20px] border border-indigo-100 bg-white/90 p-5 shadow-lg shadow-indigo-900/5">
            <span className="grid size-16 place-items-center rounded-[14px] bg-indigo-100 text-indigo-700"><FileText className="size-8" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold">{a.title}</h2>
              <p className="text-sm text-indigo-900">Due: {a.due}</p>
            </div>
            <Link href={`/student/assignments/${a.id}`} className="flex items-center gap-2 rounded-[12px] bg-indigo-700 px-6 py-3 font-semibold text-white">
              {a.status === "To Do" ? "Submit" : "View"} <ArrowRight className="size-5" />
            </Link>
          </article>
        ))}
        {!shown.length && <p className="rounded-[20px] bg-white/80 p-8 text-center">Nothing under {tab}.</p>}
      </section>
    </StudentShell>
  );
}