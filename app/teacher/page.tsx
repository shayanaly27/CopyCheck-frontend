import "@fontsource-variable/inter";
import Link from "next/link";
import {
  ArrowRight, ArrowUp, BookOpen, Check, ClipboardCheck, Clock, Database, FileText, Flag,
  FlaskConical, GraduationCap, LayoutList, Lock, Network, Plus, ShieldCheck, Users,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";

const stats = [
  { label: "Classes", value: 3, change: "+0", Icon: Users, text: "text-indigo-600", chip: "bg-indigo-100", edge: "border-indigo-200" },
  { label: "Students", value: 112, change: "+5", Icon: GraduationCap, text: "text-emerald-700", chip: "bg-emerald-100", edge: "border-emerald-200" },
  { label: "Open Assignments", value: 4, change: "+1", Icon: ClipboardCheck, text: "text-blue-600", chip: "bg-blue-100", edge: "border-blue-200" },
  { label: "Flagged Pairs", value: 7, change: "+2", Icon: Flag, text: "text-rose-600", chip: "bg-rose-100", edge: "border-rose-200" },
];

const tone = {
  Open: "bg-indigo-100 text-indigo-700",
  Checked: "bg-emerald-100 text-emerald-800",
  Closed: "bg-slate-200/70 text-slate-600",
};

const assignments = [
  { title: "Research Essay: AI Ethics", code: "CS 301", due: "Jan 4, 2027", done: "38/40", status: "Open", Icon: FileText, color: "bg-indigo-100 text-indigo-600" },
  { title: "Midterm Lab Report", code: "CS 204", due: "Dec 29, 2026", done: "34/36", status: "Open", Icon: FlaskConical, color: "bg-emerald-100 text-emerald-600" },
  { title: "Database Schema Design", code: "CS 315", due: "Dec 20, 2026", done: "36/36", status: "Checked", Icon: Database, color: "bg-blue-100 text-blue-600" },
  { title: "Algorithm Complexity Proof", code: "CS 204", due: "Dec 14, 2026", done: "35/36", status: "Closed", Icon: Network, color: "bg-orange-100 text-orange-600" },
  { title: "Literature Review Draft", code: "CS 301", due: "Dec 8, 2026", done: "40/40", status: "Checked", Icon: BookOpen, color: "bg-teal-100 text-teal-600" },
] as const;

const red = "bg-rose-100 text-rose-700", amber = "bg-amber-100 text-amber-700", green = "bg-emerald-100 text-emerald-800";

const checks = [
  { title: "Research Essay: AI Ethics", date: "Dec 28, 2026", method: "N-gram, Paraphrase", time: "1m 42s", flag: "4 flagged pairs", color: red, ring: "#111827 90%,#dfe1ee 0" },
  { title: "Database Schema Design", date: "Dec 21, 2026", method: "AST, Token match", time: "58s", flag: "2 flagged pairs", color: amber, ring: "#16934f 55%,#f5a623 0 90%,#dfe1ee 0" },
  { title: "Algorithm Complexity Proof", date: "Dec 15, 2026", method: "Exact match, Citation filter", time: "1m 14s", flag: "1 flagged pair", color: green, ring: "#16934f 85%,#dfe1ee 0" },
  { title: "Literature Review Draft", date: "Dec 9, 2026", method: "N-gram, Citation filter", time: "2m 05s", flag: "0 flagged pairs", color: green, ring: "#16934f 85%,#fbdc9b 0 95%,#dfe1ee 0" },
];

const panel = "flex min-h-0 flex-col rounded-[--spacing(22)] border border-indigo-100 bg-white/90 px-[--spacing(18)] shadow-xl shadow-indigo-900/5";
const head = "flex h-[--spacing(64)] shrink-0 items-center gap-[--spacing(14)] text-[length:max(16px,--spacing(22))] font-bold";
const more = "ml-auto flex items-center gap-2 text-[length:max(12px,--spacing(16))] font-semibold text-indigo-700";
const small = "text-[length:max(11px,--spacing(14))]";

export default function TeacherDashboard() {
  return (
    <div className="min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[--spacing(20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] lg:[--spacing:var(--u)]">
      <div className="flex min-h-svh flex-col overflow-hidden bg-linear-160 from-[#ececfd] via-[#f8f8ff] to-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[--spacing(28)] lg:shadow-2xl">
        <Sidebar />

        {/* Content */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-[--spacing(20)] overflow-y-auto [scrollbar-gutter:stable] px-4 py-6 lg:px-[--spacing(34)] lg:py-[--spacing(26)]">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[length:max(24px,--spacing(36))] font-extrabold tracking-tight">Welcome back, Sara 👋</h1>
              <p className="text-[length:max(13px,--spacing(19))] text-[#444a85]">Here’s what’s happening with your classes today.</p>
            </div>
            <Link href="/teacher/assignments" className="flex h-[max(40px,--spacing(50))] items-center gap-[--spacing(12)] rounded-[--spacing(14)] bg-linear-100 from-[#3b22d8] to-[#5a3cf0] px-[max(16px,--spacing(24))] text-[length:max(13px,--spacing(16))] font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:brightness-110">
              <Plus className="size-5" /> New Assignment
            </Link>
          </header>

          <section className="grid shrink-0 grid-cols-2 gap-[--spacing(16)] lg:grid-cols-4">
            {stats.map(({ Icon, ...s }) => (
              <article key={s.label} className={`relative flex flex-col gap-[--spacing(14)] overflow-hidden rounded-[--spacing(22)] border bg-white p-[--spacing(22)] pb-8 shadow-lg shadow-indigo-900/5 lg:h-[--spacing(138)] lg:flex-row lg:pb-0 ${s.edge}`}>
                <svg className={`absolute inset-x-0 bottom-0 h-3/5 w-full fill-current ${s.text}`} viewBox="0 0 240 90" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M10 90C70 70 110 80 150 50S210 25 240 5V90Z" opacity=".1" />
                  <path d="M40 90C100 68 130 90 175 62S220 45 240 35V90Z" opacity=".12" />
                </svg>
                <span className={`relative grid size-[max(40px,--spacing(56))] shrink-0 place-items-center rounded-[--spacing(14)] ${s.chip} ${s.text}`}>
                  <Icon className="size-[58%] stroke-[2.4]" />
                </span>
                <div className="relative lg:pt-[--spacing(14)]">
                  <p className="text-[length:max(12px,--spacing(15))] font-medium whitespace-nowrap">{s.label}</p>
                  <strong className="text-[length:max(26px,--spacing(36))] font-extrabold">{s.value}</strong>
                </div>
                <em className={`absolute right-[--spacing(16)] bottom-[--spacing(12)] flex items-center gap-1 text-[length:max(12px,--spacing(16))] font-bold not-italic ${s.text}`}>
                  <ArrowUp className="size-4 stroke-3" /> {s.change}
                </em>
              </article>
            ))}
          </section>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-[--spacing(14)] lg:grid-cols-[587fr_435fr]">
            <section className={panel}>
              <h2 className={head}>
                <LayoutList className="size-[max(22px,--spacing(32))] rounded-[--spacing(8)] bg-indigo-600 p-1 text-white" /> Recent Assignments
                <Link href="/teacher/assignments" className={more}>View All <ArrowRight className="size-4" /></Link>
              </h2>
              <div className="overflow-x-auto pb-1 lg:min-h-0 lg:flex-1">
                <table className={`w-full min-w-[520px] text-left lg:h-full lg:min-w-0 ${small}`}>
                  <thead className="text-[#33386f]">
                    <tr className="h-[--spacing(46)]">
                      {["Title", "Class", "Due Date", "Submissions", "Status"].map((h) => (
                        <th key={h} className="bg-[#f0f0fd] px-2 font-medium whitespace-nowrap first:rounded-l-[--spacing(14)] first:pl-[--spacing(20)] last:rounded-r-[--spacing(14)]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-100 text-[#33386f]">
                    {assignments.map(({ Icon, ...a }) => (
                      <tr key={a.title} className="h-14 lg:h-auto">
                        <td className="w-[38%] px-2">
                          <div className="flex items-center gap-[--spacing(14)] font-semibold text-[#0e1248]">
                            <span className={`grid size-[max(28px,--spacing(42))] shrink-0 place-items-center rounded-[--spacing(12)] ${a.color}`}><Icon className="size-[60%] stroke-[2.3]" /></span>
                            {a.title}
                          </div>
                        </td>
                        <td className="px-2">{a.code}</td>
                        <td className="px-2">{a.due}</td>
                        <td className="px-2 font-semibold text-[#0e1248]">{a.done}</td>
                        <td className="px-2">
                          <span className={`inline-flex items-center gap-1 rounded-[--spacing(10)] px-[--spacing(12)] py-[--spacing(6)] font-semibold ${tone[a.status]}`}>
                            {a.status === "Checked" && <Check className="size-3.5 stroke-3" />}
                            {a.status === "Closed" && <Lock className="size-3.5" />}
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className={panel}>
              <h2 className={head}>
                <ShieldCheck className="size-[max(24px,--spacing(36))] fill-indigo-600 text-white" /> Recent Checks
                <Link href="/teacher/results" className={more}>View All <ArrowRight className="size-4" /></Link>
              </h2>
              <ul className="flex min-h-0 flex-1 flex-col divide-y divide-indigo-100 border-t border-indigo-100">
                {checks.map((c) => (
                  <li key={c.title} className="flex flex-1 items-center gap-[--spacing(14)] py-1">
                    <span className="size-[max(22px,--spacing(32))] shrink-0 rounded-full [mask:radial-gradient(farthest-side,#0000_66%,#000_68%)]" style={{ background: `conic-gradient(${c.ring})` }} />
                    <div className={`min-w-0 flex-1 leading-snug text-[#474c84] ${small}`}>
                      <div className="flex items-center justify-between gap-2">
                        <b className="truncate text-[length:max(12px,--spacing(16))] font-semibold text-[#0e1248]">{c.title}</b>
                        <span className={`shrink-0 rounded-[--spacing(10)] px-[--spacing(10)] py-[--spacing(3)] font-semibold ${c.color}`}>{c.flag}</span>
                      </div>
                      <p>{c.date} • {c.method}</p>
                      <p className="flex items-center gap-1"><Clock className="size-3.5" /> {c.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section className="relative flex shrink-0 items-center gap-[--spacing(22)] overflow-hidden rounded-[--spacing(22)] border-2 border-indigo-200 bg-[#dedcfb] px-[--spacing(30)] py-3 lg:h-[--spacing(92)]">
            <span className="absolute -right-[--spacing(20)] -bottom-[--spacing(90)] size-[--spacing(200)] rounded-full bg-[#c3bdf7]/60" />
            <span className="absolute right-[--spacing(110)] -bottom-[--spacing(120)] size-[--spacing(180)] rounded-full bg-[#cbc6f9]/60" />
            <ShieldCheck className="size-[max(28px,--spacing(46))] shrink-0 fill-indigo-600 text-white" />
            <div className="relative">
              <h3 className="text-[length:max(14px,--spacing(19))] font-bold">Maintaining Academic Integrity Together</h3>
              <p className="text-[length:max(12px,--spacing(16))] text-[#33386f]">CopyCheck helps ensure originality and promotes honest academic work.</p>
            </div>
            <GraduationCap className="relative ml-auto hidden size-[--spacing(76)] fill-indigo-500 text-indigo-500 lg:block" />
          </section>
        </main>
      </div>
    </div>
  );
}