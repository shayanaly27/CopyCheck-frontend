"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, ChevronLeft, CircleCheck, Clock, FileText } from "lucide-react";
import StudentShell from "@/components/StudentShell";
import { api, type Assignment, type Course } from "@/lib/api";

type Row = Assignment & { submitted: boolean };
export default function CoursePage() {
  const { code: courseId } = useParams<{code:string}>();
  const [course,setCourse]=useState<Course|null>(null);
  const [rows,setRows]=useState<Row[]>([]);
  const [tab,setTab]=useState("To Do");
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [now,setNow]=useState(0);
  useEffect(()=>{let alive=true;Promise.all([api.courses(),api.courseAssignments(courseId)]).then(async([courses,assignments])=>{const data=await Promise.all(assignments.map(async(a)=>({assignment:a,submission:await api.mySubmission(a.id)})));if(!alive)return;setCourse(courses.find((c)=>c.id===courseId)??null);setRows(data.map(({assignment,submission})=>({...assignment,submitted:!!submission})));setNow(Date.now());}).catch((e)=>{if(alive)setError(e.message)}).finally(()=>{if(alive)setLoading(false)});return()=>{alive=false}},[courseId]);
  const shown=rows.filter((a)=>tab==="To Do"?!a.submitted&&a.status==="open"&&new Date(a.due_at).getTime()>=now:tab==="Submitted"?a.submitted:!a.submitted&&(a.status==="closed"||new Date(a.due_at).getTime()<now));
  return <StudentShell><Link href="/student" className="flex items-center gap-1 font-semibold text-indigo-700"><ChevronLeft className="size-5"/>My Courses</Link><h1 className="mt-3 text-3xl font-extrabold">{course?.name??(loading?"Loading course…":"Course")}</h1><p className="font-semibold text-indigo-700">{course?.code}</p>{error&&<p role="alert" className="mt-3 text-rose-700">{error}</p>}<div className="mt-6 flex flex-wrap gap-3">{["To Do","Submitted","Missed"].map((item)=><button key={item} onClick={()=>setTab(item)} aria-pressed={tab===item} className={`rounded-full border border-indigo-200 px-5 py-2.5 font-semibold ${tab===item?"bg-indigo-700 text-white":"bg-white/70"}`}>{item} ({rows.filter((a)=>item==="To Do"?!a.submitted&&a.status==="open"&&new Date(a.due_at).getTime()>=now:item==="Submitted"?a.submitted:!a.submitted&&(a.status==="closed"||new Date(a.due_at).getTime()<now)).length})</button>)}</div><section className="mt-5 space-y-4">{shown.map((a)=><article key={a.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-indigo-100 bg-white/90 p-5 shadow-lg"><span className="grid size-12 place-items-center rounded-xl bg-indigo-100 text-indigo-700">{a.submitted?<CircleCheck/>:<FileText/>}</span><div className="min-w-0 flex-1"><h2 className="font-bold">{a.title}</h2><p className="flex items-center gap-2 text-sm text-indigo-900"><Clock className="size-4"/>Due {new Date(a.due_at).toLocaleString()}</p></div><Link href={`/student/assignments/${a.id}`} className="flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 font-semibold text-white">{a.submitted?"View submission":"Open"}<ArrowRight className="size-4"/></Link></article>)}{!loading&&!shown.length&&<p className="rounded-2xl bg-white p-8 text-center">Nothing under {tab}.</p>}</section></StudentShell>;
}


