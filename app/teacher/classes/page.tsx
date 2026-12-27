"use client";

import "@fontsource-variable/inter";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Boxes, ClipboardList, EllipsisVertical, Globe, GraduationCap, Laptop, Plus, Users, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { api, type Course } from "@/lib/api";

type CourseCard = Course & { students: number; assignments: number };
const body = "text-[length:max(13px,calc(var(--u)*17))]";
const button = "flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold cursor-pointer";
const artFor = (code: string) => code.startsWith("CS 40") ? Laptop : code.startsWith("CS 20") ? Boxes : code.startsWith("CS 31") ? Globe : GraduationCap;

export default function ClassesPage() {
  const [classes, setClasses] = useState<CourseCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api.courses().then(async (items) => {
      const cards = await Promise.all(items.map(async (course) => {
        const [students, assignments] = await Promise.all([api.students(course.id), api.courseAssignments(course.id)]);
        return { ...course, students: students.length, assignments: assignments.length };
      }));
      if (alive) setClasses(cards);
    }).catch((e) => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  function close() { setOpen(false); setName(""); setCode(""); setError(""); }

  async function create(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim(), cleanCode = code.trim().toUpperCase();
    if (!cleanName || !cleanCode) { setError("Enter both the class name and course code."); return; }
    try {
      const created = await api.createCourse({ name: cleanName, code: cleanCode });
      setClasses((current) => [...current, { ...created, students: 0, assignments: 0 }]);
      close();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not create class."); }
  }

  async function remove(course: CourseCard) {
    try { await api.archiveCourse(course.id); setClasses((current) => current.filter((item) => item.id !== course.id)); setMenu(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not archive class."); }
  }

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[--spacing(20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] lg:[--spacing:var(--u)]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[--spacing(28)] lg:shadow-2xl">
        <Sidebar />
        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto px-5 py-8 lg:px-12">
          <header className="relative flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-4xl font-extrabold">Classes</h1><p className={`text-[#2c3170] ${body}`}>Manage your university classes and create new ones.</p></div><button onClick={() => setOpen(true)} className={`${button} bg-indigo-700 text-white`}><Plus className="size-5" /> Create Class</button></header>
          {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}
          {loading ? <p className="mt-8 rounded-2xl bg-white p-6">Loading classes…</p> : !classes.length ? <p className="mt-8 rounded-2xl border border-indigo-200 bg-white/80 p-8 text-center">No classes yet. Create your first class to get started.</p> : (
            <section className="relative mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {classes.map((course) => { const Art = artFor(course.code); return (
                <article key={course.id} className="relative flex min-h-64 flex-col overflow-hidden rounded-2xl border border-indigo-200 bg-white/80 p-6 shadow-lg shadow-indigo-900/10">
                  <Art className="absolute top-6 right-6 size-20 stroke-1 text-indigo-500 opacity-40" />
                  <button onClick={() => setMenu(menu === course.id ? "" : course.id)} aria-label={`Options for ${course.name}`} className="absolute top-4 right-3 cursor-pointer p-1"><EllipsisVertical className="size-5" /></button>
                  {menu === course.id && <button onClick={() => remove(course)} className="absolute top-12 right-3 z-10 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow-lg">Archive class</button>}
                  <span className="self-start rounded-lg bg-indigo-100 px-3 py-1 font-bold text-indigo-700">{course.code}</span>
                  <h2 className="relative mt-3 max-w-[75%] text-xl font-bold">{course.name}</h2>
                  <div className={`mt-auto flex flex-wrap gap-4 text-[#2c3170] ${body}`}><span className="flex items-center gap-2"><Users className="size-4" /> {course.students} students</span><span className="flex items-center gap-2"><ClipboardList className="size-4" /> {course.assignments} assignments</span></div>
                  <div className="mt-5 flex items-center justify-between"><span className="text-sm font-medium text-teal-700">Active</span><Link href={`/teacher/classes/${encodeURIComponent(course.id)}`} className="flex items-center gap-2 rounded-full border border-indigo-200 px-4 py-2 text-sm font-semibold hover:bg-indigo-50">Open <ArrowRight className="size-4" /></Link></div>
                </article>
              ); })}
            </section>
          )}
        </main>
      </div>
      {open && <div className="fixed inset-0 z-20 grid place-items-center bg-[#10145a]/25 p-4" onKeyDown={(e) => e.key === "Escape" && close()}><form onSubmit={create} role="dialog" aria-modal="true" aria-label="Create class" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-start gap-4"><span className="grid size-12 place-items-center rounded-full bg-indigo-100 text-indigo-700"><GraduationCap /></span><div className="flex-1"><h2 className="text-xl font-bold">Create class</h2><p className="text-sm text-indigo-800">Add a course to your portal.</p></div><button type="button" onClick={close} aria-label="Close"><X className="size-5" /></button></div><label className="mt-5 block text-sm font-semibold">Class name<input autoFocus required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block h-11 w-full rounded-xl border border-indigo-200 px-3 font-normal" placeholder="e.g. Operating Systems" /></label><label className="mt-4 block text-sm font-semibold">Course code<input required value={code} onChange={(e) => setCode(e.target.value)} className="mt-1 block h-11 w-full rounded-xl border border-indigo-200 px-3 font-normal" placeholder="e.g. CS 320" /></label>{error && <p role="alert" className="mt-3 text-sm text-rose-600">{error}</p>}<div className="mt-5 flex justify-end gap-3"><button type="button" onClick={close} className={`${button} border border-indigo-200`}>Cancel</button><button type="submit" className={`${button} bg-indigo-700 text-white`}><Plus className="size-4" />Create</button></div></form></div>}
    </div>
  );
}

