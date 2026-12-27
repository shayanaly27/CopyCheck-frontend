"use client";

import "@fontsource-variable/inter";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Calendar, Check, ChevronLeft, Clock, GraduationCap, Play, Search, ShieldCheck, Users } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { api, type Assignment, type CheckRun, type Course, type Submission, type User } from "@/lib/api";

export default function AssignmentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [runs, setRuns] = useState<CheckRun[]>([]);
  const [processes, setProcesses] = useState(4);
  const [threshold, setThreshold] = useState(40);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([api.assignment(id), api.courses(), api.submissions(id), api.checks(id)]).then(async ([a, courses, submissions, runs]) => {
      const course = courses.find((item) => item.id === a.course_id) ?? null;
      const students = course ? await api.students(course.id) : [];
      if (!alive) return;
      setAssignment(a); setCourse(course); setStudents(students); setSubmissions(submissions); setRuns(runs);
    }).catch((e) => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id]);

  async function check() {
    setError(""); setChecking(true);
    try { const run = await api.startCheck(id, processes, threshold); router.push(`/teacher/assignments/${id}/check?run=${encodeURIComponent(run.id)}`); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not start the originality check."); setChecking(false); }
  }
  const shown = submissions.filter((s) => `${s.file_name} ${students.find((x) => x.id === s.student_id)?.full_name ?? ""} ${students.find((x) => x.id === s.student_id)?.student_number ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const submittedIds = new Set(submissions.map((s) => s.student_id));
  const missing = students.filter((s) => !submittedIds.has(s.id));

  if (loading) return <div className="min-h-svh bg-[#eeeefe] p-8">Loading assignment…</div>;
  if (!assignment) return <div className="min-h-svh bg-[#eeeefe] p-8"><Link href="/teacher/assignments" className="text-indigo-700">Back to assignments</Link><p role="alert" className="mt-4 text-rose-700">{error || "Assignment not found."}</p></div>;

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-5"><div className="flex min-h-svh flex-col overflow-hidden bg-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-3xl"><Sidebar /><main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-5 py-7 lg:px-8">
      <Link href="/teacher/assignments" className="flex items-center gap-2 font-semibold text-indigo-700"><ChevronLeft className="size-5" /> Back to Assignments</Link>
      <header className="mt-4 flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-3xl font-extrabold">{assignment.title}</h1><p className="mt-2 inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-1 font-semibold text-indigo-800"><GraduationCap className="size-4" />{course?.name ?? "Class"} ({course?.code ?? ""})</p><p className="mt-2 flex items-center gap-2 text-sm"><Calendar className="size-4" /> Due {new Date(assignment.due_at).toLocaleString()} · {assignment.status}</p></div><div className="rounded-2xl bg-white p-5"><p className="flex items-center gap-2 font-semibold"><Users className="size-5" />{submissions.length} of {students.length} submitted</p><div className="mt-2 h-2 w-56 rounded-full bg-indigo-100"><div className="h-full rounded-full bg-indigo-600" style={{width:`${students.length ? submissions.length/students.length*100 : 0}%`}} /></div></div></header>
      {error&&<p role="alert" className="mt-4 text-rose-700">{error}</p>}
      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]"><section className="rounded-2xl border border-indigo-100 bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Submissions ({submissions.length})</h2><label className="flex h-10 w-full max-w-xs items-center gap-2 rounded-xl border border-indigo-200 px-3"><Search className="size-4 text-indigo-700" /><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search student or file..." className="min-w-0 flex-1 outline-none" /></label></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-indigo-100/70"><tr className="h-11">{["Student","File","Submitted","Status"].map((h)=><th key={h} className="px-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-indigo-100">{shown.map((s)=>{const student=students.find((x)=>x.id===s.student_id);return <tr key={s.id}><td className="px-3 py-3">{student?.full_name ?? student?.email ?? "Student"}<small className="block text-indigo-700">{student?.student_number}</small></td><td className="px-3 py-3">{s.file_name}</td><td className="px-3 py-3">{new Date(s.submitted_at).toLocaleString()}</td><td className="px-3 py-3"><span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1 font-semibold text-emerald-800"><Check className="size-4" />Submitted</span></td></tr>})}{missing.map((s)=><tr key={s.id}><td className="px-3 py-3">{s.full_name}<small className="block text-indigo-700">{s.student_number}</small></td><td className="px-3 py-3">—</td><td className="px-3 py-3">—</td><td className="px-3 py-3" ><span className="rounded-lg bg-rose-100 px-2 py-1 font-semibold text-rose-700">Missing</span></td></tr>)}{!shown.length&&!missing.length&&<tr><td colSpan={4} className="p-6 text-center">No students are enrolled in this class.</td></tr>}</tbody></table></div></section>
      <section className="rounded-2xl border border-indigo-100 bg-white p-5"><h2 className="flex items-center gap-2 text-lg font-bold"><ShieldCheck className="size-6 text-indigo-700" /> Originality check</h2><p className="mt-2 text-sm text-indigo-900">Compare submitted PDFs across MPI processes.</p><p className="mt-5 font-semibold">Number of processes</p><div className="mt-2 grid grid-cols-4 gap-2">{[1,2,4,8].map((n)=><button key={n} aria-pressed={processes===n} onClick={()=>setProcesses(n)} className={`h-10 rounded-xl border font-bold ${processes===n?"border-indigo-600 bg-indigo-600 text-white":"border-indigo-100"}`}>{n}</button>)}</div><label className="mt-5 flex justify-between font-semibold" htmlFor="threshold">Similarity threshold <b>{threshold}%</b></label><input id="threshold" type="range" min={0} max={100} step={5} value={threshold} onChange={(e)=>setThreshold(Number(e.target.value))} className="mt-2 w-full accent-indigo-600" /><button disabled={checking||submissions.length<2} onClick={check} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 font-semibold text-white disabled:opacity-50"><Play className="size-5" />{checking?"Starting…":"Check submissions"}</button><h3 className="mt-5 border-t border-indigo-100 pt-4 font-bold">Previous runs</h3>{runs.length?<ul className="divide-y divide-indigo-100">{runs.map((run)=><li key={run.id} className="flex items-center gap-2 py-3 text-sm"><Clock className="size-4 text-indigo-600" />{run.process_count} processes · {run.threshold}%<span className="ml-auto">{run.status==="completed"?`${run.runtime_seconds}s`:run.status}</span>{run.status==="completed"&&<Link href={`/teacher/results/${assignment.id}?run=${run.id}`} className="text-indigo-700">Open</Link>}</li>)}</ul>:<p className="mt-2 text-sm text-indigo-800">No check runs yet.</p>}</section></div>
    </main></div></div>
  );
}

