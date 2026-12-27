"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, CircleCheck, Clock, FileText, GraduationCap, Trophy } from "lucide-react";
import StudentShell from "@/components/StudentShell";
import { api, type Assignment, type Course } from "@/lib/api";

type Task = Assignment & { submitted: boolean; course: Course | undefined };

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [pending, setPending] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    Promise.all([api.courses(), api.assignments()]).then(async ([items, assignments]) => {
      const checks = await Promise.all(assignments.map(async (assignment) => ({ assignment, submission: await api.mySubmission(assignment.id) })));
      if (!alive) return;
      setCourses(items);
      setPending(checks.filter(({assignment,submission})=>assignment.status==="open"&&!submission).map(({assignment})=>({...assignment,submitted:false,course:items.find((c)=>c.id===assignment.course_id)})));
    }).catch((e)=>{if(alive)setError(e.message)}).finally(()=>{if(alive)setLoading(false)});
    return ()=>{alive=false};
  }, []);

  return <StudentShell><div className="relative isolate"><div className="flex flex-wrap items-start justify-between gap-4"><div><span className="inline-flex items-center gap-2 rounded-full bg-indigo-200/70 px-4 py-2 font-bold text-indigo-800"><GraduationCap className="size-5" />Student Portal</span><h1 className="mt-4 text-4xl font-extrabold lg:text-6xl">My Courses</h1><p className="mt-2 text-lg text-indigo-900">Open a course to see and submit assignments.</p></div></div></div>
    {error&&<p role="alert" className="mt-5 text-rose-700">{error}</p>}
    <section className="mt-7 flex flex-wrap items-center gap-4 rounded-2xl border border-indigo-100 bg-white/80 px-6 py-4 shadow-lg"><h2 className="flex items-center gap-2 font-bold text-indigo-700"><Clock className="size-5" />Upcoming deadlines</h2>{loading?<span>Loading…</span>:pending.length?pending.slice(0,4).map((a)=><Link key={a.id} href={`/student/assignments/${a.id}`} className="rounded-xl bg-indigo-50 px-4 py-2 text-sm hover:bg-indigo-100"><b className="block">{a.title}</b><span>{a.course?.code ?? "Class"} · {new Date(a.due_at).toLocaleDateString()}</span></Link>):<p className="text-sm text-indigo-800">No pending assignments.</p>}</section>
    {loading?<p className="mt-6 rounded-2xl bg-white p-6">Loading courses…</p>:!courses.length?<p className="mt-6 rounded-2xl bg-white p-8 text-center">You are not enrolled in any courses yet.</p>:<section className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{courses.map((course)=>{const count=pending.filter((a)=>a.course_id===course.id).length;return <article key={course.id} className="flex min-h-64 flex-col rounded-2xl border border-indigo-100 bg-white/90 p-6 shadow-lg"><span className="grid size-14 place-items-center rounded-2xl bg-indigo-100 text-indigo-700"><GraduationCap className="size-7" /></span><span className="mt-4 w-fit rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-700">{course.code}</span><h2 className="mt-3 text-xl font-extrabold">{course.name}</h2><p className="mt-auto flex items-center gap-2 border-t border-indigo-100 pt-4 text-sm">{count?<Calendar className="size-5 text-indigo-700"/>:<CircleCheck className="size-5 text-emerald-600"/>}{count?`${count} pending assignment${count===1?"":"s"}`:"No pending assignments"}</p><Link href={`/student/courses/${encodeURIComponent(course.id)}`} className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-700 font-semibold text-white">Open course <ArrowRight className="size-4" /></Link></article>})}</section>}
    <section className="mt-7 flex items-center gap-4 rounded-2xl border border-indigo-200 bg-indigo-100/80 p-5"><Trophy className="size-10 shrink-0 text-indigo-700"/><div><h2 className="font-extrabold">Keep up the great work!</h2><p className="text-sm text-indigo-900">Submit work on time and review originality results with your teacher.</p></div><FileText className="ml-auto hidden size-8 text-indigo-500 sm:block"/></section>
  </StudentShell>;
}
