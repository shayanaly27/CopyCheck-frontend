import Link from "next/link";
import {
  ArrowRight, Calendar, CircleCheck, Clock, CodeXml, Database, GraduationCap, Settings, Trophy,
} from "lucide-react";
import StudentShell from "@/components/StudentShell";
import { StudentProfileTrigger } from "@/components/StudentProfile";
import { assignments, courses } from "@/lib/student-data";

const look: Record<string, { Icon: typeof CodeXml; color: string; wave: string }> = {
  "CS 401": { Icon: CodeXml, color: "bg-indigo-100 text-indigo-700", wave: "text-indigo-500" },
  "CS 204": { Icon: Database, color: "bg-blue-100 text-blue-600", wave: "text-blue-500" },
  "CS 315": { Icon: Settings, color: "bg-emerald-100 text-emerald-600", wave: "text-emerald-500" },
};

// Sample countdowns. Calculate these from the real due date later.
const left: Record<number, string> = { 3: "6 days left", 2: "2 days left" };

export default function CoursesPage() {
  const pending = assignments.filter((a) => a.status === "To Do");

  return (
    <StudentShell>
      <div className="relative isolate">
        <svg className="pointer-events-none absolute -inset-x-10 -top-10 -z-10 h-72 w-[calc(100%+5rem)]" viewBox="0 0 1400 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M520 300C700 130 850 260 1000 120S1250 90 1400 130V0H900C750 60 650 200 520 300Z" fill="#b9b7f9" opacity=".4" />
        </svg>

        <StudentProfileTrigger className="ml-auto flex w-fit cursor-pointer items-center gap-3 rounded-full border border-indigo-100 bg-white/70 px-5 py-2.5 font-semibold shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
          <span className="grid size-8 place-items-center rounded-full bg-indigo-100 text-indigo-700">
            <GraduationCap className="size-5" />
          </span>
          Ali Khan
        </StudentProfileTrigger>
        <GraduationCap className="pointer-events-none absolute top-2 right-52 hidden size-48 fill-indigo-600 text-indigo-900 xl:block" />

        <span className="inline-flex items-center gap-3 rounded-full bg-indigo-200/70 px-4 py-2 font-bold text-indigo-800">
          <GraduationCap className="size-5" /> Student Portal
        </span>
        <h1 className="mt-4 text-4xl font-extrabold lg:text-6xl">My Courses</h1>
        <p className="mt-2 text-lg text-indigo-900">Open a course to see and submit its assignments.</p>
      </div>

      <section className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-[24px] border border-indigo-100 bg-white/80 px-7 py-4 shadow-lg shadow-indigo-900/5">
        <h2 className="flex items-center gap-3 self-start font-bold text-indigo-700"><Clock className="size-7" /> Upcoming Deadlines</h2>
        {pending.map((a, i) => (
          <Link key={a.id} href={`/student/assignments/${a.id}`} className={`flex gap-3 pt-3 ${i ? "sm:border-l sm:border-indigo-200 sm:pl-8" : ""}`}>
            <i className={`mt-1 size-3.5 shrink-0 rounded-full ring-4 ${i ? "bg-amber-500 ring-amber-100" : "bg-rose-500 ring-rose-100"}`} />
            <span className="text-sm">
              <b className="block">{a.title}</b>
              Due: {a.due} • <b className={i ? "text-amber-600" : "text-rose-600"}>{left[a.id]}</b>
            </span>
          </Link>
        ))}
        <a href="#courses" className="ml-auto flex items-center gap-2 font-bold text-indigo-700">View All <ArrowRight className="size-5" /></a>
      </section>

      <section id="courses" className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => {
          const count = pending.filter((a) => a.code === c.code).length;
          const { Icon, color, wave } = look[c.code];
          return (
            <article key={c.code} className="relative isolate flex min-h-80 flex-col overflow-hidden rounded-[24px] border border-indigo-100 bg-white/90 p-6 shadow-xl shadow-indigo-900/5 transition hover:-translate-y-1">
              <svg className={`absolute inset-x-0 top-0 -z-10 h-1/2 w-full fill-current ${wave}`} viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 150C130 40 230 110 400 10V150Z" opacity=".07" />
              </svg>
              <div className="flex items-start justify-between">
                <span className={`grid size-18 place-items-center rounded-[16px] ${color}`}><Icon className="size-9" /></span>
                <span className="rounded-full bg-indigo-100 px-4 py-1.5 font-bold text-indigo-700">{c.code}</span>
              </div>
              <h3 className="mt-4 text-2xl leading-tight font-extrabold">{c.name}</h3>
              <p className="mt-auto flex items-center gap-3 border-t border-indigo-100 pt-5">
                {count ? <Calendar className="size-6 text-indigo-700" /> : <CircleCheck className="size-6 text-emerald-600" />}
                {count ? `${count} pending assignment${count > 1 ? "s" : ""}` : "All caught up!"}
              </p>
              <Link href={`/student/courses/${encodeURIComponent(c.code)}`}
                className={`mt-4 flex h-13 items-center justify-center gap-3 rounded-[14px] border-2 font-bold ${count ? "border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-600" : "border-indigo-200 text-indigo-700 hover:bg-indigo-50"}`}>
                {count ? "Open Course" : "View Course"} <ArrowRight className="size-5" />
              </Link>
            </article>
          );
        })}
      </section>

      <section className="mt-8 flex items-center gap-6 rounded-[24px] border border-indigo-200 bg-indigo-200/60 px-7 py-5">
        <span className="grid size-20 shrink-0 place-items-center rounded-full bg-indigo-200"><Trophy className="size-11 fill-indigo-600 text-indigo-700" /></span>
        <div className="border-l border-indigo-300 pl-7">
          <h2 className="text-xl font-extrabold">Keep up the great work!</h2>
          <p className="text-indigo-900">Stay on track with your courses and submit assignments on time.</p>
        </div>
      </section>
    </StudentShell>
  );
}