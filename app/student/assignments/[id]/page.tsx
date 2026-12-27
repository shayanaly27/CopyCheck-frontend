"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft, CircleCheck, CircleAlert, Send, Upload } from "lucide-react";
import StudentShell from "@/components/StudentShell";
import { api, type Assignment, type Submission } from "@/lib/api";

export default function SubmitPage() {
  const { id } = useParams<{ id: string }>();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([api.assignment(id), api.mySubmission(id)]).then(([a, s]) => {
      if (!alive) return;
      setAssignment(a);
      setSubmission(s);
      setNow(Date.now());
    }).catch((e) => { if (alive) setError(e.message); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [id]);

  function chooseFile(next?: File) {
    setError("");
    if (!next) { setFile(null); return; }
    if (!next.name.toLowerCase().endsWith(".pdf") || next.type && next.type !== "application/pdf") {
      setError("Choose a PDF file."); setFile(null); return;
    }
    const maxMb = Math.min(assignment?.max_file_size_mb ?? 10, 10);
    if (next.size > maxMb * 1024 * 1024) { setError(`The file must be ${maxMb} MB or smaller.`); setFile(null); return; }
    setFile(next);
  }

  async function submit() {
    if (!file) return;
    setSending(true); setError("");
    try { setSubmission(await api.submitPdf(id, file)); setFile(null); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not upload your PDF."); }
    finally { setSending(false); }
  }

  if (loading) return <StudentShell><p className="rounded-2xl bg-white p-6">Loading assignment…</p></StudentShell>;
  if (!assignment) return <StudentShell><p role="alert" className="rounded-2xl bg-white p-6 text-rose-700">{error || "Assignment not found."}</p></StudentShell>;
  const due = new Date(assignment.due_at).toLocaleString();
  const closed = assignment.status !== "open" || (now > 0 && new Date(assignment.due_at).getTime() < now);

  return (
    <StudentShell>
      <Link href={`/student/courses/${encodeURIComponent(assignment.course_id)}`} className="flex items-center gap-1 font-semibold text-indigo-700"><ChevronLeft className="size-5" /> Back to course</Link>
      <section className="mx-auto mt-5 max-w-2xl rounded-[22px] bg-white p-7 shadow-xl shadow-indigo-900/10">
        <h1 className="text-3xl font-extrabold">{assignment.title}</h1>
        <p className="mt-2 text-sm">Due: {due}</p>
        <p className="mt-4 whitespace-pre-wrap text-indigo-900">{assignment.instructions || "Upload your work as a single PDF file before the deadline."}</p>
        {submission && !file ? (
          <div role="status" className="mt-6 rounded-[14px] bg-emerald-100 p-4 text-emerald-800"><p className="flex items-center gap-3 font-semibold"><CircleCheck className="size-6" /> PDF submitted</p><p className="mt-1 text-sm">{submission.file_name} · {new Date(submission.submitted_at).toLocaleString()}</p>{!closed && <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm font-bold underline">Replace PDF<input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => chooseFile(e.target.files?.[0])} /></label>}</div>
        ) : closed ? <p className="mt-6 rounded-xl bg-slate-100 p-4 text-slate-700">This assignment is closed.</p> : (
          <>
            <label className="mt-6 flex cursor-pointer flex-col items-center gap-2 rounded-[18px] border-2 border-dashed border-indigo-300 bg-indigo-50 p-10 text-center focus-within:ring-2 focus-within:ring-indigo-500"><Upload className="size-10 text-indigo-700" /><b>{file ? file.name : "Choose a PDF"}</b><small>Maximum {Math.min(assignment.max_file_size_mb, 10)} MB</small><input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => chooseFile(e.target.files?.[0])} /></label>
            {error && <p role="alert" className="mt-2 flex items-center gap-2 text-sm text-rose-600"><CircleAlert className="size-4" />{error}</p>}
            <button disabled={!file || sending} onClick={submit} className="mt-4 flex h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-[14px] bg-indigo-700 font-bold text-white disabled:cursor-default disabled:opacity-40"><Send className="size-5" />{sending ? "Uploading..." : submission ? "Replace submission" : "Submit assignment"}</button>
          </>
        )}
      </section>
    </StudentShell>
  );
}

