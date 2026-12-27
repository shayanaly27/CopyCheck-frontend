"use client";

import "@fontsource-variable/inter";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ChevronLeft, ClipboardList, EllipsisVertical, FileText, GraduationCap, IdCard, Mail, Plus, Search, ShieldCheck, User, UserPlus, Users, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { api, type Assignment, type Course, type User as Student } from "@/lib/api";

const empty = { name: "", number: "", email: "", password: "" };
const button = "flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 font-semibold";

export default function ClassDetailPage() {
  const { code: courseId } = useParams<{ code: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tab, setTab] = useState("Students");
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const [allCourses, roster, tasks] = await Promise.all([api.courses(), api.students(courseId), api.courseAssignments(courseId)]);
    setCourse(allCourses.find((item) => item.id === courseId) ?? null);
    setStudents(roster);
    setAssignments(tasks);
  }
  useEffect(() => { let alive = true; Promise.all([api.courses(), api.students(courseId), api.courseAssignments(courseId)]).then(([allCourses, roster, tasks]) => { if (!alive) return; setCourse(allCourses.find((item) => item.id === courseId) ?? null); setStudents(roster); setAssignments(tasks); }).catch((e) => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); }); return () => { alive = false; }; }, [courseId]);

  function close() { setOpen(false); setForm(empty); setError(""); }
  async function add(e: FormEvent) {
    e.preventDefault(); setError("");
    try {
      await api.addStudent(courseId, { full_name: form.name.trim(), student_number: form.number.trim().toUpperCase(), email: form.email.trim().toLowerCase(), temporary_password: form.password });
      await load(); close();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create student account."); }
  }
  async function remove(student: Student) {
    try { await api.removeStudent(courseId, student.id); setStudents((current) => current.filter((item) => item.id !== student.id)); setMenu(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not remove student."); }
  }
  const shown = students.filter((s) => `${s.full_name} ${s.student_number ?? ""} ${s.email}`.toLowerCase().includes(query.trim().toLowerCase()));

  if (loading) return <div className="min-h-svh bg-[#eeeefe] p-8">Loading class…</div>;
  if (!course) return <div className="min-h-svh bg-[#eeeefe] p-8"><Link href="/teacher/classes" className="text-indigo-700">Back to classes</Link><p role="alert" className="mt-4 text-rose-700">{error || "Class not found."}</p></div>;

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[calc(var(--u)*20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[calc(var(--u)*28)] lg:shadow-2xl"><Sidebar />
        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto px-5 py-8 lg:px-12">
          <Link href="/teacher/classes" className="flex items-center gap-2 text-sm font-semibold text-indigo-700"><ChevronLeft className="size-4" /> Classes</Link>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-3xl font-extrabold">{course.name}</h1><p className="mt-1 font-semibold text-indigo-700">{course.code}</p></div><span className="flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-2 font-semibold"><Users className="size-5" /> {students.length} enrolled students</span></div>
          {error && !open && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
          <div className="mt-6 flex gap-6 border-b border-indigo-200">{[{label:"Students",Icon:Users},{label:"Assignments",Icon:FileText}].map(({label,Icon})=><button key={label} onClick={()=>setTab(label)} className={`flex cursor-pointer items-center gap-2 border-b-2 pb-3 font-semibold ${tab===label?"border-indigo-600 text-indigo-700":"border-transparent"}`}><Icon className="size-5" />{label}</button>)}</div>
          {tab === "Students" ? <><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><label className="flex h-11 w-full max-w-md items-center gap-3 rounded-xl border-2 border-indigo-100 bg-white px-4"><Search className="size-5 text-indigo-700" /><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search by name, ID, or email..." className="min-w-0 flex-1 outline-none" /></label><button onClick={()=>setOpen(true)} className={`${button} bg-indigo-700 text-white`}><UserPlus className="size-5" />Add student</button></div>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-indigo-200 bg-white/90"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-indigo-100/70"><tr className="h-12">{["Student ID","Name","Email",""].map((h,i)=><th key={i} className="px-4">{h}</th>)}</tr></thead><tbody className="divide-y divide-indigo-100">{shown.map((s)=><tr key={s.id} className="h-14"><td className="px-4 font-semibold">{s.student_number || "—"}</td><td className="px-4">{s.full_name}</td><td className="px-4">{s.email}</td><td className="px-4 text-right">{menu===s.id&&<button onClick={()=>remove(s)} className="mr-2 rounded-lg bg-rose-100 px-3 py-1.5 font-semibold text-rose-700">Remove</button>}<button onClick={()=>setMenu(menu===s.id?"":s.id)} aria-label={`Options for ${s.full_name}`}><EllipsisVertical className="size-5" /></button></td></tr>)}{!shown.length&&<tr><td colSpan={4} className="p-6 text-center">No students found.</td></tr>}</tbody></table></div>
          </> : <section className="mt-5 space-y-3">{assignments.map((a)=><article key={a.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-indigo-100 bg-white p-4"><span className="grid size-12 place-items-center rounded-xl bg-indigo-100 text-indigo-700"><ClipboardList /></span><div className="min-w-0 flex-1"><h2 className="font-bold">{a.title}</h2><p className="text-sm text-indigo-800">Due {new Date(a.due_at).toLocaleString()} · {a.status}</p></div><Link href={`/teacher/assignments/${a.id}`} className="flex items-center gap-2 rounded-lg bg-indigo-100 px-4 py-2 font-semibold text-indigo-700">Open <ArrowRight className="size-4" /></Link></article>)}{!assignments.length&&<p className="rounded-2xl bg-white p-6">No assignments for this class yet.</p>}</section>}
          <div className="mt-auto flex items-center gap-4 rounded-2xl border border-indigo-200 bg-indigo-100/80 p-5"><ShieldCheck className="size-9 shrink-0 text-indigo-700" /><div><h3 className="font-bold">Manage Students Efficiently</h3><p className="text-sm">Keep track of your class enrollment and assignments.</p></div></div>
        </main>
      </div>
      {open && <div className="fixed inset-0 z-20 grid place-items-center overflow-y-auto bg-[#10145a]/25 p-4" onKeyDown={(e)=>e.key==="Escape"&&close()}><form onSubmit={add} noValidate role="dialog" aria-modal="true" aria-label="Add student" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start gap-4"><span className="grid size-12 place-items-center rounded-full bg-indigo-100 text-indigo-700"><GraduationCap /></span><div className="flex-1"><h2 className="text-xl font-bold">Add student</h2><p className="text-sm text-indigo-800">Create an account and enroll the student in {course.code}.</p></div><button type="button" onClick={close} aria-label="Close"><X className="size-5" /></button></div>{[{key:"name",label:"Name",Icon:User,placeholder:"Student name"},{key:"number",label:"Student ID",Icon:IdCard,placeholder:"e.g. 2023-CS-064"},{key:"email",label:"Email",Icon:Mail,placeholder:"student@university.edu"},{key:"password",label:"Temporary password",Icon:ShieldCheck,placeholder:"At least 8 characters"}].map(({key,label,Icon,placeholder})=><label key={key} className="mt-4 block text-sm font-semibold">{label}<span className="mt-1 flex h-11 items-center gap-3 rounded-xl border border-indigo-200 px-3"><Icon className="size-4" /><input required type={key==="password"?"password":key==="email"?"email":"text"} minLength={key==="password"?8:undefined} value={form[key as keyof typeof form]} onChange={(e)=>setForm({...form,[key]:e.target.value})} placeholder={placeholder} className="min-w-0 flex-1 outline-none" /></span></label>)}{error&&<p role="alert" className="mt-3 text-sm text-rose-600">{error}</p>}<div className="mt-5 flex justify-end gap-3"><button type="button" onClick={close} className={`${button} border border-indigo-200`}>Cancel</button><button type="submit" className={`${button} bg-indigo-700 text-white`}><Plus className="size-4" />Add student</button></div></form></div>}
    </div>
  );
}


