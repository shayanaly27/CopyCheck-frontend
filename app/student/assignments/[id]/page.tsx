"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft, CircleCheck, Send, Upload } from "lucide-react";
import StudentShell from "@/components/StudentShell";
import { assignments } from "@/lib/student-data";

export default function SubmitPage() {
  const { id } = useParams();
  const a = assignments.find((x) => x.id === Number(id));
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(a?.status === "Submitted");

  if (!a) return <StudentShell>Assignment not found.</StudentShell>;

  function pick(f?: File) {
    const tooBig = !!f && f.size > 10 * 1024 * 1024;
    setError(tooBig ? "The file must be 10 MB or smaller." : "");
    setFile(tooBig ? null : f ?? null);
  }

  return (
    <StudentShell>
      <Link href={`/student/courses/${encodeURIComponent(a.code)}`} className="flex items-center gap-1 font-semibold text-indigo-700"><ChevronLeft className="size-5" /> Back to course</Link>
      <section className="mx-auto mt-5 max-w-2xl rounded-[22px] bg-white p-7 shadow-xl shadow-indigo-900/10">
        <p className="font-bold text-indigo-700">{a.code}</p>
        <h1 className="text-3xl font-extrabold">{a.title}</h1>
        <p className="mt-1 text-sm">Due: {a.due} • 11:59 PM</p>
        <p className="mt-4 text-indigo-900">Upload your work as a single file before the deadline.</p>

        {sent ? (
          <p role="status" className="mt-6 flex items-center gap-3 rounded-[14px] bg-emerald-100 p-4 font-semibold text-emerald-800">
            <CircleCheck className="size-6 shrink-0" /> Submitted{file ? `: ${file.name}` : ""}
          </p>
        ) : (
          <>
            <label className="mt-6 flex cursor-pointer flex-col items-center gap-2 rounded-[18px] border-2 border-dashed border-indigo-300 bg-indigo-50 p-10 text-center focus-within:ring-2 focus-within:ring-indigo-500">
              <Upload className="size-10 text-indigo-700" />
              <b>{file ? file.name : "Choose a file"}</b>
              <small>Maximum 10 MB</small>
              <input type="file" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            </label>
            <p aria-live="polite" className="min-h-7 pt-1 text-sm text-rose-600">{error}</p>
            <button disabled={!file} onClick={() => setSent(true)}
              className="flex h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-[14px] bg-indigo-700 font-bold text-white disabled:cursor-default disabled:opacity-40">
              <Send className="size-5" /> Submit assignment
            </button>
          </>
        )}
      </section>
    </StudentShell>
  );
}