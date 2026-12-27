"use client";

import "@fontsource-variable/inter";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, ChevronLeft, CircleAlert, Clock, FilePlus2, FileText, GraduationCap, Layers, Pencil, Send } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { api, type Course } from "@/lib/api";

const text = "text-[length:max(13px,calc(var(--u)*16))]";
const label = `block font-semibold ${text}`;
const box = "mt-1.5 flex items-center gap-3 rounded-xl border-2 bg-white px-4 text-indigo-800 focus-within:border-indigo-600";
const height = "h-[max(42px,calc(var(--u)*46))]";
const input = `min-w-0 flex-1 bg-transparent text-[#0e1248] outline-none placeholder:text-[#7c7fc4] ${text}`;
const button = `${text} flex h-[max(42px,calc(var(--u)*50))] cursor-pointer items-center justify-center gap-3 rounded-xl px-[calc(var(--u)*28)] font-semibold`;

export default function NewAssignmentPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [size, setSize] = useState("10");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.courses().then((items) => { setCourses(items); setCourseId(items[0]?.id ?? ""); }).catch((e) => setError(e.message));
  }, []);

  async function publish(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!courseId || !title.trim() || !instructions.trim() || !date || !time) {
      setError("Choose a class and fill in the title, instructions, and due date and time.");
      return;
    }
    const due = new Date(`${date}T${time}`);
    if (due <= new Date()) { setError("Due date and time must be in the future."); return; }
    setLoading(true);
    try {
      const assignment = await api.createAssignment({ course_id: courseId, title: title.trim(), instructions: instructions.trim(), due_at: due.toISOString(), max_file_size_mb: Number(size) });
      router.push(`/teacher/assignments/${assignment.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create assignment."); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[calc(var(--u)*20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[calc(var(--u)*28)] lg:shadow-2xl">
        <Sidebar />
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-6 lg:px-[calc(var(--u)*46)]">
          <Link href="/teacher/assignments" className={`flex items-center gap-2 font-semibold text-indigo-700 ${text}`}><ChevronLeft className="size-5" /> Back to Assignments</Link>
          <header className="mt-3 flex items-center gap-5"><span className="grid size-16 place-items-center rounded-2xl bg-indigo-100 text-indigo-600"><FilePlus2 className="size-9" /></span><div><h1 className="text-3xl font-extrabold">New Assignment</h1><p className={`text-[#444a85] ${text}`}>Create an assignment for one of your classes.</p></div></header>
          <form onSubmit={publish} className="mx-auto mt-5 w-full max-w-3xl space-y-4 rounded-3xl bg-[#fdfdff] p-6 shadow-xl shadow-indigo-900/10">
            <label className={label}>Title<div className={`${box} ${height}`}><Pencil className="size-5" /><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Programming Assignment 1" className={input} /></div></label>
            <label className={label}>Class<div className={`${box} ${height}`}><GraduationCap className="size-5" /><select required value={courseId} onChange={(e) => setCourseId(e.target.value)} className={`${input} cursor-pointer`}><option value="">Choose a class</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}</select></div></label>
            <label className={label}>Instructions<div className={`${box} items-start py-3`}><FileText className="mt-1 size-5" /><textarea required rows={4} maxLength={10000} value={instructions} onChange={(e) => setInstructions(e.target.value)} className={`${input} resize-y`} placeholder="Enter assignment instructions..." /></div></label>
            <div className="grid gap-4 sm:grid-cols-2"><label className={label}>Due date<div className={`${box} ${height}`}><Calendar className="size-5" /><input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className={input} /></div></label><label className={label}>Due time<div className={`${box} ${height}`}><Clock className="size-5" /><input required type="time" value={time} onChange={(e) => setTime(e.target.value)} className={input} /></div></label></div>
            <label className={label}>Maximum PDF size<div className={`${box} ${height}`}><Layers className="size-5" /><select value={size} onChange={(e) => setSize(e.target.value)} className={`${input} cursor-pointer`}>{[5, 10, 25].map((n) => <option key={n} value={n}>{n} MB</option>)}</select></div></label>
            {error && <p role="alert" className="flex items-center gap-2 text-sm text-rose-600"><CircleAlert className="size-4" />{error}</p>}
            {!courses.length && !error && <p className="text-sm text-indigo-700">Create a class first before publishing an assignment.</p>}
            <div className="flex justify-end gap-3"><Link href="/teacher/assignments" className={`${button} border-2 border-indigo-100`}>Cancel</Link><button disabled={loading || !courses.length} type="submit" className={`${button} bg-indigo-700 text-white disabled:opacity-50`}><Send className="size-5" />{loading ? "Publishing..." : "Publish Assignment"}</button></div>
          </form>
        </main>
      </div>
    </div>
  );
}
