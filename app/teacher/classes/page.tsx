"use client";

import "@fontsource-variable/inter";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, Boxes, ClipboardList, Code, EllipsisVertical, Globe, GraduationCap, Laptop, Plus, Users, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";

const initial = [
  { code: "CS 401", name: "Parallel and Distributed Computing", students: 38, assignments: 4, Art: Laptop },
  { code: "CS 204", name: "Data Structures", students: 42, assignments: 5, Art: Boxes },
  { code: "CS 315", name: "Web Engineering", students: 32, assignments: 3, Art: Globe },
];

const body = "text-[length:max(13px,calc(var(--u)*17))]";
const button = "flex items-center justify-center gap-[calc(var(--u)*10)] rounded-[calc(var(--u)*12)] px-[calc(var(--u)*26)] h-[max(40px,calc(var(--u)*54))] font-semibold cursor-pointer";
const primary = `${button} bg-[#3422d6] text-white shadow-lg shadow-indigo-700/30 hover:brightness-110`;

export default function ClassesPage() {
  const [classes, setClasses] = useState(initial);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function close() {
    setOpen(false);
    setName("");
    setCode("");
    setError("");
  }

  function create(e: FormEvent) {
    e.preventDefault();
    const n = name.trim(), c = code.trim().toUpperCase();
    if (!n || !c) return setError("Enter both the class name and course code.");
    if (classes.some((x) => x.code === c)) return setError("That course code already exists.");
    setClasses([...classes, { code: c, name: n, students: 0, assignments: 0, Art: GraduationCap }]);
    close();
  }

  const fields = [
    { label: "Class name", hint: "e.g. Operating Systems", value: name, set: setName, Icon: GraduationCap },
    { label: "Course code", hint: "e.g. CS 320", value: code, set: setCode, Icon: Code },
  ];

  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[--spacing(20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] lg:[--spacing:var(--u)]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[--spacing(28)] lg:shadow-2xl">
        <Sidebar />

        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto [scrollbar-gutter:stable] px-[max(16px,calc(var(--u)*50))] py-[calc(var(--u)*40)]">
          <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 w-full" viewBox="0 0 1300 560" preserveAspectRatio="none" aria-hidden="true">
            <path d="M380 560C560 420 760 500 920 300S1180 60 1300 40V560Z" fill="#aaa8f5" opacity=".3" />
            <path d="M0 560C200 420 480 560 760 420S1100 260 1300 300V560Z" fill="#b8b6f8" opacity=".35" />
          </svg>

          <header className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[length:max(28px,calc(var(--u)*40))] font-extrabold">Classes</h1>
              <p className={`text-[#2c3170] ${body}`}>Manage your university classes and create new ones.</p>
            </div>
            <button onClick={() => setOpen(true)} className={`${primary} ${body}`}><Plus className="size-5" /> Create Class</button>
          </header>

          <section className="relative mt-[calc(var(--u)*36)] grid gap-[calc(var(--u)*26)] md:grid-cols-2 lg:grid-cols-3">
            {classes.map(({ Art, ...c }) => (
              <article key={c.code} className="relative flex min-h-[calc(var(--u)*262)] flex-col overflow-hidden rounded-[calc(var(--u)*20)] border border-[#c3c5f5] bg-white/50 p-[calc(var(--u)*26)] shadow-lg shadow-indigo-900/10">
                <Art className="absolute top-[calc(var(--u)*30)] right-[calc(var(--u)*30)] size-[calc(var(--u)*96)] stroke-1 text-[#5a55e8] opacity-50" />
                <button onClick={() => setMenu(menu === c.code ? "" : c.code)} aria-label={`Options for ${c.name}`}
                  className="absolute top-[calc(var(--u)*18)] right-[calc(var(--u)*10)] cursor-pointer p-1"><EllipsisVertical className="size-5" /></button>
                {menu === c.code && (
                  <button onClick={() => setClasses(classes.filter((x) => x.code !== c.code))}
                    className="absolute top-12 right-3 z-10 cursor-pointer rounded-lg bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow-lg">Delete class</button>
                )}
                <span className="self-start rounded-[calc(var(--u)*9)] bg-[#c9c9fa] px-[calc(var(--u)*12)] py-[calc(var(--u)*5)] text-[length:max(12px,calc(var(--u)*16))] font-bold text-[#2c1fc4]">{c.code}</span>
                <h2 className="relative mt-[calc(var(--u)*12)] max-w-[75%] text-[length:max(17px,calc(var(--u)*23))] leading-tight font-bold">{c.name}</h2>
                <div className="mt-auto flex flex-wrap gap-[calc(var(--u)*16)] text-[length:max(12px,calc(var(--u)*16))] text-[#2c3170]">
                  <span className="flex items-center gap-2"><Users className="size-4" /> {c.students} students</span>
                  <span className="flex items-center gap-2"><ClipboardList className="size-4" /> {c.assignments} assignments</span>
                </div>
                <div className="mt-[calc(var(--u)*22)] flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[length:max(12px,calc(var(--u)*16))] font-medium text-teal-700"><i className="size-3 rounded-full bg-emerald-500" /> Active</span>
                  <Link href={`/teacher/classes/${encodeURIComponent(c.code)}`} className="flex items-center gap-2 rounded-full border border-[#b9baf5] px-[calc(var(--u)*18)] py-[calc(var(--u)*10)] text-[length:max(12px,calc(var(--u)*15))] font-semibold hover:bg-white">
                    Open <ArrowRight className="size-4" />
                  </Link>
                </div>
              </article>
            ))}
          </section>

          <div className="relative mt-auto flex items-end justify-between pt-[calc(var(--u)*40)]">
            <div className="border-l-4 border-[#4a35e8] pl-[calc(var(--u)*24)]">
              <h3 className="text-[length:max(20px,calc(var(--u)*30))] font-extrabold">Build. Teach. Inspire.</h3>
              <p className="text-[length:max(14px,calc(var(--u)*22))] text-[#33386f]">Manage your classes efficiently<br />with CopyCheck.</p>
            </div>
            <svg className="hidden w-[calc(var(--u)*270)] lg:block" viewBox="0 0 270 280" aria-hidden="true">
              <path d="M75 70v75c30 22 90 22 115 0V70Z" fill="#2f2b99" />
              <path d="M35 55L132 15l97 40-97 45Z" fill="#413ab5" />
              <path d="M205 62v80l-10 30h24l-10-30" stroke="#4a43c8" strokeWidth="5" fill="#4a43c8" />
              <rect x="28" y="163" width="215" height="44" rx="8" fill="#8d89f0" />
              <rect x="40" y="172" width="190" height="24" fill="#eeeefd" />
              <rect x="5" y="212" width="260" height="55" rx="9" fill="#7771ea" />
              <rect x="18" y="224" width="140" height="32" fill="#eeeefd" />
            </svg>
          </div>
        </main>
      </div>

      {open && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-[#10145a]/20 p-4" onKeyDown={(e) => e.key === "Escape" && close()}>
          <form onSubmit={create} role="dialog" aria-modal="true" aria-label="Create class"
            className="w-full max-w-[max(340px,calc(var(--u)*538))] rounded-[calc(var(--u)*24)] bg-[#fdfdff] p-[max(20px,calc(var(--u)*30))] shadow-2xl">
            <div className="flex items-start gap-[calc(var(--u)*18)]">
              <span className="grid size-[max(44px,calc(var(--u)*62))] shrink-0 place-items-center rounded-full bg-[#b9b3fb] text-[#2c1fc4]"><GraduationCap className="size-[55%]" /></span>
              <div className="flex-1">
                <h2 className="text-[length:max(20px,calc(var(--u)*25))] font-bold">Create class</h2>
                <p className="text-[length:max(12px,calc(var(--u)*15))] text-[#3c41a0]">Add a new university course to your portal.</p>
              </div>
              <button type="button" onClick={close} aria-label="Close" className="cursor-pointer"><X className="size-5" /></button>
            </div>

            {fields.map(({ label, hint, value, set, Icon }, i) => (
              <label key={label} className={`mt-[calc(var(--u)*24)] block font-semibold ${body}`}>
                {label}
                <span className="mt-2 flex h-[max(44px,calc(var(--u)*48))] items-center gap-3 rounded-[calc(var(--u)*12)] border-2 border-[#d9d9f8] px-4 text-[#2c1fc4] focus-within:border-indigo-600">
                  <Icon className="size-5 shrink-0" />
                  <input autoFocus={i === 0} value={value} onChange={(e) => set(e.target.value)} placeholder={hint}
                    className="min-w-0 flex-1 font-normal text-[#090d42] outline-none placeholder:text-[#7c7fc4]" />
                </span>
              </label>
            ))}
            <p aria-live="polite" className="min-h-6 pt-1 text-sm text-rose-600">{error}</p>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={close} className={`${button} ${body} border-2 border-[#d9d9f8]`}>Cancel</button>
              <button type="submit" className={`${primary} ${body}`}><Plus className="size-5" /> Create</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}