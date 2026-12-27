"use client";

import "@fontsource-variable/inter";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, FileText, Plus, Search, Users } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { api, type Assignment, type Course } from "@/lib/api";

type Row = Assignment & { course: Course; submitted: number; total: number; checked: boolean };

export default function AssignmentsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [query, setQuery] = useState("");
  const [course, setCourse] = useState("All Classes");
  const [status, setStatus] = useState("All Statuses");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([api.assignments(), api.courses()]).then(async ([tasks, courses]) => {
      const rows = await Promise.all(tasks.map(async (assignment) => {
        const [submissions, checks] = await Promise.all([api.submissions(assignment.id), api.checks(assignment.id)]);
        const course = courses.find((item) => item.id === assignment.course_id);
        if (!course) return null;
        const roster = await api.students(course.id);
        return { ...assignment, course, submitted: submissions.length, total: roster.length, checked: checks.some((check) => check.status === "completed") };
      }));
      if (alive) setRows(rows.filter((item): item is Row => !!item));
    }).catch((e) => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const shown = useMemo(() => rows.filter((a) => {
    const label = a.status === "closed" ? "Closed" : a.checked ? "Checked" : "Open";
    return (course === "All Classes" || a.course.id === course) && (status === "All Statuses" || status === label) && `${a.title} ${a.course.code} ${a.course.name}`.toLowerCase().includes(query.trim().toLowerCase());
  }), [rows, course, status, query]);

  return (
    <div className="h-svh overflow-hidden bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:p-[--spacing(20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] lg:[--spacing:var(--u)]"><div className="flex h-full min-h-0 flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:flex-row lg:rounded-[--spacing(28)] lg:shadow-2xl"><Sidebar />
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-5 py-7 lg:px-11"><header className="flex flex-wrap items-start justify-between gap-4"><div><span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-700">Instructor Portal</span><h1 className="mt-3 text-4xl font-extrabold">Assignments</h1><p className="text-indigo-900">Create, manage and track assignments.</p></div><Link href="/teacher/assignments/new" className="flex h-12 items-center gap-2 rounded-xl bg-indigo-700 px-5 font-semibold text-white"><Plus className="size-5" />New Assignment</Link></header>
        <div className="mt-6 flex flex-wrap gap-3"><label className="flex h-11 min-w-64 flex-1 items-center gap-2 rounded-xl border border-indigo-200 bg-white px-3"><Search className="size-5 text-indigo-700" /><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search title or class..." className="min-w-0 flex-1 outline-none" /></label><select value={course} onChange={(e)=>setCourse(e.target.value)} aria-label="Filter by class" className="h-11 rounded-xl border border-indigo-200 bg-white px-3">{["All Classes",...new Set(rows.map((r)=>r.course.id))].map((id)=>id==="All Classes"?<option key={id}>{id}</option>:<option key={id} value={id}>{rows.find((r)=>r.course.id===id)?.course.code}</option>)}</select><select value={status} onChange={(e)=>setStatus(e.target.value)} aria-label="Filter by status" className="h-11 rounded-xl border border-indigo-200 bg-white px-3">{["All Statuses","Open","Checked","Closed"].map((s)=><option key={s}>{s}</option>)}</select></div>
        {error&&<p role="alert" className="mt-4 text-rose-700">{error}</p>}
        {loading?<p className="mt-6 rounded-2xl bg-white p-6">Loading assignments…</p>:!shown.length?<p className="mt-6 rounded-2xl bg-white p-8 text-center">No assignments match the current filters.</p>:<section className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{shown.map((a)=>{const label=a.status==="closed"?"Closed":a.checked?"Checked":"Open";const percent=a.total?Math.round(a.submitted/a.total*100):0;return <article key={a.id} className="rounded-2xl border border-indigo-100 bg-white/90 p-5 shadow-lg"><div className="flex items-start gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-700"><FileText /></span><div className="min-w-0 flex-1"><h2 className="font-bold">{a.title}</h2><p className="text-sm text-indigo-700">{a.course.code}</p></div><span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold">{label}</span></div><p className="mt-4 flex items-center gap-2 text-sm"><Calendar className="size-4" /> Due {new Date(a.due_at).toLocaleString()}</p><p className="mt-3 flex items-center gap-2 text-sm"><Users className="size-4" /> {a.submitted} / {a.total} submissions</p><div className="mt-2 h-2 rounded-full bg-indigo-100"><div className="h-full rounded-full bg-indigo-600" style={{width:`${percent}%`}} /></div><Link href={`/teacher/assignments/${a.id}`} className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-700 font-semibold text-white">Open <ArrowRight className="size-4" /></Link></article>})}</section>}
      </main></div></div>
  );
}
