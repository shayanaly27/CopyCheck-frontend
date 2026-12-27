"use client";

import "@fontsource-variable/inter";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar, ChevronLeft, CircleAlert, Clock, FilePlus2, FileText, GraduationCap, Layers, Pencil, Send,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";

const classes = [
  "Parallel and Distributed Computing (CS 401)",
  "Data Structures (CS 204)",
  "Web Engineering (CS 315)",
];

const empty = { title: "", course: classes[0], instructions: "", date: "", time: "", size: "10 MB" };

const text = "text-[length:max(13px,calc(var(--u)*16))]";
const label = `block font-semibold ${text}`;
const box = "mt-1.5 flex items-center gap-3 rounded-xl border-2 bg-white px-4 text-indigo-800 focus-within:border-indigo-600";
const height = "h-[max(42px,calc(var(--u)*46))]";
const input = `min-w-0 flex-1 bg-transparent text-[#0e1248] outline-none placeholder:text-[#7c7fc4] ${text}`;
const button = `${text} flex h-[max(42px,calc(var(--u)*50))] cursor-pointer items-center justify-center gap-3 rounded-xl px-[calc(var(--u)*28)] font-semibold`;

function Message({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p className="mt-1 flex items-center gap-2 text-sm text-rose-600">
      <CircleAlert className="size-4 fill-rose-600 text-white" /> {error}
    </p>
  );
}

export default function NewAssignmentPage() {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  function set(key: keyof typeof empty, value: string) {
    setForm({ ...form, [key]: value });
    setErrors({ ...errors, [key]: "" });
    setDone(false);
  }

  function publish(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = "Assignment title is required.";
    if (!form.instructions.trim()) next.instructions = "Instructions are required.";
    if (!form.date) next.date = "Due date is required.";
    if (!form.time) next.time = "Due time is required.";
    if (form.date && form.time && new Date(`${form.date}T${form.time}`) <= new Date())
      next.date = "Due date and time cannot be in the past.";
    setErrors(next);
    // Send the form to your FastAPI backend here later.
    setDone(Object.keys(next).length === 0);
  }

  const border = (key: string) => (errors[key] ? "border-rose-500" : "border-indigo-100");

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[calc(var(--u)*20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[calc(var(--u)*28)] lg:shadow-2xl">
        <Sidebar />

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-[max(20px,calc(var(--u)*24))] lg:px-[calc(var(--u)*46)]">
          <Link href="/teacher/assignments" className={`flex items-center gap-2 font-semibold text-indigo-700 ${text}`}>
            <ChevronLeft className="size-5" /> Back to Assignments
          </Link>

          <header className="mt-3 flex items-center gap-5">
            <span className="grid size-[max(54px,calc(var(--u)*80))] shrink-0 place-items-center rounded-2xl bg-indigo-100 text-indigo-600">
              <FilePlus2 className="size-[55%]" />
            </span>
            <div>
              <h1 className="text-[length:max(26px,calc(var(--u)*34))] font-extrabold">New Assignment</h1>
              <p className={`text-[#444a85] ${text}`}>Create a new assignment for your class.</p>
            </div>
          </header>

          <form onSubmit={publish} noValidate
            className="mx-auto mt-4 w-full max-w-[max(340px,calc(var(--u)*800))] space-y-[calc(var(--u)*14)] rounded-3xl bg-[#fdfdff] p-[max(18px,calc(var(--u)*26))] shadow-xl shadow-indigo-900/10">
            <div>
              <label htmlFor="title" className={label}>Title <span className="text-rose-600">*</span></label>
              <div className={`${box} ${height} ${border("title")}`}>
                <Pencil className="size-5 shrink-0" />
                <input id="title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Programming Assignment 1" className={input} />
              </div>
              <Message error={errors.title} />
            </div>

            <div>
              <label htmlFor="course" className={label}>Class <span className="text-rose-600">*</span></label>
              <div className={`${box} ${height} border-indigo-100`}>
                <GraduationCap className="size-5 shrink-0" />
                <select id="course" value={form.course} onChange={(e) => set("course", e.target.value)} className={`${input} cursor-pointer`}>
                  {classes.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="instructions" className={label}>Instructions <span className="text-rose-600">*</span></label>
              <div className={`${box} items-start py-3 ${border("instructions")}`}>
                <FileText className="size-5 shrink-0" />
                <textarea id="instructions" rows={3} maxLength={2000} value={form.instructions}
                  onChange={(e) => set("instructions", e.target.value)} placeholder="Enter assignment instructions..." className={`${input} resize-none`} />
                <span className="self-end text-xs whitespace-nowrap">{form.instructions.length} / 2000</span>
              </div>
              <Message error={errors.instructions} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {([
                { key: "date", title: "Due Date", type: "date", Icon: Calendar },
                { key: "time", title: "Due Time", type: "time", Icon: Clock },
              ] as const).map(({ key, title, type, Icon }) => (
                <div key={key}>
                  <label htmlFor={key} className={label}>{title} <span className="text-rose-600">*</span></label>
                  <div className={`${box} ${height} ${border(key)}`}>
                    <Icon className="size-5 shrink-0" />
                    <input id={key} type={type} value={form[key]} onChange={(e) => set(key, e.target.value)} className={input} />
                  </div>
                  <Message error={errors[key]} />
                </div>
              ))}
            </div>

            <div className="sm:w-1/2">
              <label htmlFor="size" className={label}>Maximum File Size</label>
              <div className={`${box} ${height} border-indigo-100`}>
                <Layers className="size-5 shrink-0" />
                <select id="size" value={form.size} onChange={(e) => set("size", e.target.value)} className={`${input} cursor-pointer`}>
                  {["5 MB", "10 MB", "25 MB"].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {done && <p role="status" className="text-sm font-semibold text-emerald-700">Form is valid. It isn’t saved yet because the backend isn’t connected.</p>}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => router.push("/teacher")} className={`${button} border-2 border-indigo-100`}>Cancel</button>
              <button type="submit" className={`${button} bg-linear-100 from-[#3b22d8] to-[#5a3cf0] text-white shadow-lg shadow-indigo-600/30 hover:brightness-110`}>
                <Send className="size-5" /> Publish Assignment
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}