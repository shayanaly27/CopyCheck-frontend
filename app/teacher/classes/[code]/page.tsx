"use client";

import "@fontsource-variable/inter";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronRight, EllipsisVertical, FileText, GraduationCap, IdCard, Lock, Mail,
  Plus, RefreshCw, Search, ShieldCheck, User, UserPlus, Users, X,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";

const courses: Record<string, { name: string; students: number; assignments: number }> = {
  "CS 401": { name: "Parallel and Distributed Computing", students: 38, assignments: 4 },
  "CS 204": { name: "Data Structures", students: 42, assignments: 5 },
  "CS 315": { name: "Web Engineering", students: 32, assignments: 3 },
};

const sample = [
  { id: "2023-CS-001", name: "Ali Raza", email: "ali.raza@university.edu" },
  { id: "2023-CS-002", name: "Hina Shah", email: "hina.shah@university.edu" },
];

const empty = { name: "", id: "", email: "", password: "" };

const fields = [
  { key: "name", label: "Name", hint: "e.g. Zainab Ali", type: "text", Icon: User },
  { key: "id", label: "Student ID", hint: "e.g. 2023-CS-064", type: "text", Icon: IdCard },
  { key: "email", label: "Email", hint: "z.ali@university.edu", type: "email", Icon: Mail },
  { key: "password", label: "Temporary password", hint: "At least 8 characters", type: "text", Icon: Lock },
] as const;

const text = "text-[length:max(13px,calc(var(--u)*15))]";
const button = `${text} flex h-[max(40px,calc(var(--u)*46))] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-[calc(var(--u)*22)] font-semibold`;
const primary = `${button} bg-linear-100 from-[#3b22d8] to-[#5a3cf0] text-white shadow-lg shadow-indigo-600/30 hover:brightness-110`;

export default function ClassDetailPage() {
  const code = decodeURIComponent(String(useParams().code));
  const course = courses[code] ?? { name: code, students: 0, assignments: 0 };
  const known = code in courses;

  const [students, setStudents] = useState(known ? sample : []);
  const [tab, setTab] = useState("Students");
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const total = course.students + students.length - (known ? sample.length : 0);
  const shown = students.filter((s) => `${s.name} ${s.id} ${s.email}`.toLowerCase().includes(query.trim().toLowerCase()));

  function close() {
    setOpen(false);
    setForm(empty);
    setError("");
  }

  function generate() {
    const n = crypto.getRandomValues(new Uint32Array(2));
    setForm((f) => ({ ...f, password: `Cpx-${n[0].toString(36)}-${n[1] % 10000}` }));
  }

  function add(e: FormEvent) {
    e.preventDefault();
    const name = form.name.trim(), id = form.id.trim().toUpperCase(), email = form.email.trim().toLowerCase();
    if (!name || !id || !email) return setError("Fill in the name, student ID and email.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (students.some((s) => s.id === id || s.email === email)) return setError("A student with this ID or email already exists.");
    setStudents([...students, { id, name, email }]);
    close();
  }

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[calc(var(--u)*20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[calc(var(--u)*28)] lg:shadow-2xl">
        <Sidebar />

        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto [scrollbar-gutter:stable] px-[max(16px,calc(var(--u)*46))] py-[max(20px,calc(var(--u)*36))]">
          <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full" viewBox="0 0 1100 400" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 260C220 160 380 380 640 270S940 80 1100 120V400H0Z" fill="#b8b6f8" opacity=".25" />
            <path d="M0 340C260 270 520 400 800 300S1000 240 1100 250V400H0Z" fill="#aaa8f5" opacity=".2" />
          </svg>

          <div className="relative flex flex-wrap items-start justify-between gap-3">
            <div>
              <nav className={`flex items-center gap-2 ${text}`}>
                <Link href="/teacher/classes" className="hover:underline">Classes</Link>
                <ChevronRight className="size-4" /> {course.name}
              </nav>
              <h1 className="mt-2 flex flex-wrap items-center gap-4 text-[length:max(24px,calc(var(--u)*33))] font-extrabold">
                {course.name}
                <span className={`rounded-full bg-indigo-100 px-4 py-1 text-indigo-700 ${text}`}>{code}</span>
              </h1>
            </div>
            <span className={`flex items-center gap-3 rounded-full bg-indigo-100 px-5 py-3 font-semibold ${text}`}>
              <Users className="size-5 text-indigo-600" /> {total} enrolled students
            </span>
          </div>

          <div className="relative mt-5 flex gap-8 border-b border-indigo-200">
            {[{ label: "Students", Icon: Users }, { label: "Assignments", Icon: FileText }].map(({ label, Icon }) => (
              <button key={label} onClick={() => setTab(label)}
                className={`flex cursor-pointer items-center gap-2 border-b-3 pb-3 font-semibold ${text} ${tab === label ? "border-indigo-600 text-indigo-700" : "border-transparent"}`}>
                <Icon className="size-5" /> {label}
              </button>
            ))}
          </div>

          {tab === "Students" ? (
            <div className="relative">
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <label className="flex h-[max(42px,calc(var(--u)*46))] w-full max-w-md items-center gap-3 rounded-xl border-2 border-indigo-100 bg-white/80 px-4 focus-within:border-indigo-500">
                  <Search className="size-5 shrink-0 text-indigo-700" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, ID, or email..." aria-label="Search students"
                    className={`min-w-0 flex-1 outline-none ${text}`} />
                </label>
                <button onClick={() => setOpen(true)} className={primary}><UserPlus className="size-5" /> Add student</button>
              </div>

              <div className="mt-5 overflow-x-auto rounded-2xl border border-indigo-200 bg-white/80">
                <table className={`w-full min-w-[640px] text-left ${text}`}>
                  <thead className="bg-indigo-100/70">
                    <tr className="h-14">
                      {["Student ID", "Name", "Email", "Submissions", ""].map((h) => <th key={h} className="px-5 font-semibold">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-100">
                    {shown.map((s) => (
                      <tr key={s.id} className="h-16">
                        <td className="px-5">
                          <span className="flex items-center gap-4 whitespace-nowrap">
                            <span className="grid size-10 place-items-center rounded-full bg-indigo-100 text-indigo-600"><User className="size-5 fill-current" /></span>
                            {s.id}
                          </span>
                        </td>
                        <td className="px-5">{s.name}</td>
                        <td className="px-5">{s.email}</td>
                        <td className="px-5 font-semibold whitespace-nowrap">
                          {sample.some((x) => x.id === s.id) ? course.assignments : 0} / {course.assignments}
                        </td>
                        <td className="px-3 text-right whitespace-nowrap">
                          {menu === s.id && (
                            <button onClick={() => setStudents(students.filter((x) => x.id !== s.id))}
                              className="mr-2 cursor-pointer rounded-lg bg-rose-100 px-3 py-1.5 font-semibold text-rose-700">Remove</button>
                          )}
                          <button onClick={() => setMenu(menu === s.id ? "" : s.id)} aria-label={`Options for ${s.name}`} className="cursor-pointer align-middle">
                            <EllipsisVertical className="size-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!shown.length && <tr><td colSpan={5} className="p-6 text-center">No students found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className={`relative mt-6 rounded-2xl border border-indigo-200 bg-white/80 p-6 ${text}`}>
              The assignment list for this class isn’t built yet.
            </p>
          )}

          <div className="relative mt-auto flex items-end justify-between gap-6 pt-8">
            <svg className="hidden w-[calc(var(--u)*230)] lg:block" viewBox="0 0 270 280" aria-hidden="true">
              <path d="M75 70v75c30 22 90 22 115 0V70Z" fill="#2f2b99" />
              <path d="M35 55L132 15l97 40-97 45Z" fill="#413ab5" />
              <rect x="28" y="163" width="215" height="44" rx="8" fill="#6f68e8" />
              <rect x="40" y="172" width="190" height="24" fill="#eeeefd" />
              <rect x="5" y="212" width="260" height="55" rx="9" fill="#514ad8" />
              <rect x="18" y="224" width="140" height="32" fill="#eeeefd" />
            </svg>
            <div className="flex w-full items-center gap-5 rounded-2xl border border-indigo-200 bg-indigo-100/80 p-5 lg:w-[calc(var(--u)*530)]">
              <ShieldCheck className="size-11 shrink-0 fill-indigo-600 text-white" />
              <div>
                <h3 className="font-bold">Manage Students Efficiently</h3>
                <p className={text}>Keep track of your class enrollment and performance.</p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-20 grid place-items-center overflow-y-auto bg-[#10145a]/25 p-4" onKeyDown={(e) => e.key === "Escape" && close()}>
          <form onSubmit={add} noValidate role="dialog" aria-modal="true" aria-label="Add student" className="w-full max-w-lg rounded-3xl bg-[#fdfdff] p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-indigo-200 text-indigo-700"><GraduationCap className="size-8" /></span>
              <div className="flex-1">
                <h2 className="text-xl font-bold">Add student</h2>
                <p className="text-sm text-[#3c417c]">Create an account and enroll the student in {code}.</p>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="cursor-pointer"><X className="size-5" /></button>
            </div>

            {fields.map(({ key, label, hint, type, Icon }, i) => (
              <div key={key} className="mt-4">
                <label htmlFor={key} className="text-sm font-semibold">{label}</label>
                <div className="mt-1.5 flex gap-3">
                  <div className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-xl border-2 border-indigo-100 px-4 focus-within:border-indigo-600">
                    <Icon className="size-5 shrink-0" />
                    <input id={key} type={type} autoFocus={i === 0} autoComplete="off" placeholder={hint} value={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="min-w-0 flex-1 text-sm outline-none" />
                  </div>
                  {key === "password" && (
                    <button type="button" onClick={generate} className={`${button} bg-indigo-100`}><RefreshCw className="size-4" /> Generate</button>
                  )}
                </div>
              </div>
            ))}
            <p aria-live="polite" className="min-h-7 pt-1 text-sm text-rose-600">{error}</p>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={close} className={`${button} border-2 border-indigo-100`}>Cancel</button>
              <button type="submit" className={primary}><Plus className="size-5" /> Add student</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}