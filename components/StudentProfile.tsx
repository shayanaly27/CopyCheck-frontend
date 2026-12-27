"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { Check, GraduationCap, Sparkles, User, X } from "lucide-react";

const StudentProfileContext = createContext<(() => void) | null>(null);

export function StudentProfileProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("Student");
  useEffect(() => { let alive = true; api.me().then((user) => { if (alive) setName(user.full_name); }).catch(() => undefined); return () => { alive = false; }; }, []);

  return (
    <StudentProfileContext.Provider value={() => setIsOpen(true)}>
      {children}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#0b1042]/45 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
          onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
          tabIndex={-1}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-profile-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-[28px] border border-white/70 bg-linear-145 from-white via-[#faf9ff] to-[#efedff] shadow-2xl shadow-indigo-950/35"
          >
            <header className="relative flex items-start gap-4 overflow-hidden border-b border-indigo-100/80 px-5 pt-5 pb-4 sm:gap-6 sm:px-7 sm:pt-7">
              <span className="absolute -top-20 right-2 size-56 rounded-full bg-indigo-200/30 blur-3xl" aria-hidden="true" />
              <span className="relative grid size-[72px] shrink-0 place-items-center rounded-[20px] bg-linear-145 from-[#8267ff] to-[#472be8] text-white shadow-xl shadow-indigo-600/35 sm:size-[82px]">
                <User className="size-10 fill-white" />
              </span>
              <div className="relative min-w-0 flex-1">
                <p className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-700">Student account</p>
                <h2 id="student-profile-title" className="mt-1 text-2xl font-extrabold tracking-tight text-[#11184f] sm:text-[28px]">{name}</h2>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium text-indigo-900">
                  <GraduationCap className="size-4 text-indigo-700" /> Student
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setIsOpen(false)}
                aria-label="Close profile"
                className="relative grid size-10 shrink-0 place-items-center rounded-full bg-white/80 text-indigo-700 shadow-sm transition hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                <X className="size-5" />
              </button>
            </header>

            <div className="p-5 sm:px-7 sm:pt-4 sm:pb-6">
              <div className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-2xl border border-indigo-100 bg-indigo-100/45 p-4 sm:p-5">
                  <p className="flex items-center gap-2 text-lg font-extrabold text-[#17205d]">
                    <User className="size-5 text-indigo-600" /> Profile
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-indigo-950 sm:text-base">
                    Youâ€™re signed in as {name}, a CopyCheck student.
                  </p>
                </div>
                <div className="relative grid min-h-32 place-items-center overflow-hidden rounded-2xl bg-indigo-100/45">
                  <Sparkles className="absolute top-4 right-5 size-4 text-violet-500" aria-hidden="true" />
                  <Sparkles className="absolute bottom-8 left-4 size-3.5 text-indigo-500" aria-hidden="true" />
                  <BookStackIllustration />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="mt-5 flex h-[58px] w-full items-center justify-center gap-3 rounded-2xl bg-linear-100 from-[#633cff] to-[#4828df] px-5 text-base font-extrabold text-white shadow-lg shadow-indigo-600/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                <span className="grid size-7 place-items-center rounded-full bg-white/15"><Check className="size-5 stroke-[3]" /></span>
                Done
              </button>
            </div>
          </section>
        </div>
      )}
    </StudentProfileContext.Provider>
  );
}

function BookStackIllustration() {
  return (
    <svg className="relative w-[90%] max-w-52" viewBox="0 0 220 140" aria-hidden="true">
      <ellipse cx="112" cy="124" rx="88" ry="9" fill="#c6c2f5" />
      <path d="M31 100h151v17c0 4-4 7-8 7H39c-5 0-8-3-8-7Z" fill="#5b47db" />
      <path d="M39 92h135l9 8-9 8H39c-5 0-8-3-8-8s3-8 8-8Z" fill="#fdfdff" stroke="#8478ed" strokeWidth="3" />
      <path d="M48 76h125v16H48c-5 0-8-3-8-8s3-8 8-8Z" fill="#8779f1" />
      <path d="M46 68h132l8 8-8 8H46c-5 0-8-3-8-8s3-8 8-8Z" fill="#fff" stroke="#7062e8" strokeWidth="3" />
      <path d="m75 41 39-19 47 20-47 20Z" fill="#33278e" />
      <path d="M90 53v15c13 10 29 10 42 0V53l-18 8Z" fill="#4a39c7" />
      <path d="M160 42v25" stroke="#33278e" strokeWidth="3" />
      <circle cx="160" cy="70" r="4" fill="#5a45e8" />
      <path d="M107 64v7" stroke="#33278e" strokeWidth="2" />
    </svg>
  );
}

export function useOpenStudentProfile() {
  const openProfile = useContext(StudentProfileContext);
  if (!openProfile) throw new Error("StudentProfileTrigger must be used inside StudentProfileProvider.");
  return openProfile;
}

export function StudentProfileTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const openProfile = useOpenStudentProfile();

  return (
    <button type="button" onClick={openProfile} aria-haspopup="dialog" className={className}>
      {children}
    </button>
  );
}

