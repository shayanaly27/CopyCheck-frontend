"use client";

import "@fontsource-variable/inter";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  ArrowRight, CircleAlert, Eye, EyeOff, GraduationCap,
  Lock, LockKeyhole, LogIn, Mail, ShieldCheck, Zap,
} from "lucide-react";

const features = [
  { Icon: ShieldCheck, title: "Detect Plagiarism", text: "Ensure original work" },
  { Icon: Zap, title: "Get Results Fast", text: "In seconds, not hours" },
  { Icon: LockKeyhole, title: "Trusted by Universities", text: "Academic-grade accuracy" },
];

/* On desktop --spacing is one design pixel, so w-63 means 63px of the design, scaled to the screen */
const label = "mt-7 flex items-center gap-3 text-base font-semibold lg:mt-31 lg:gap-14 lg:text-[length:--spacing(18)]/[--spacing(24)]";
const field = "mt-2 flex h-14 items-center gap-3 rounded-xl border-2 border-[#dfe0f8] bg-[#f6f7fe] px-4 focus-within:border-indigo-600 focus-within:ring-3 focus-within:ring-indigo-600/20 lg:mt-8 lg:gap-15 lg:rounded-[--spacing(14)] lg:px-19";
const input = "min-w-0 flex-1 bg-transparent text-base text-[#2a2f6b] outline-none placeholder:text-[#9296bd] lg:text-[length:max(14px,--spacing(18))]";
const icon = "size-5 shrink-0 lg:size-24";

function DocCheck({ tick, className }: { tick: string; className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v6M7 8h7M7 12h4" />
      <circle cx="17.5" cy="17.5" r="5.5" fill="currentColor" stroke="none" />
      <path d="M15 17.6l1.7 1.7 3.2-3.3" stroke={tick} strokeWidth="1.8" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email || !password) return setError("Please enter your email and password.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");

    setLoading(true);
    // Fake login. Replace with a call to your FastAPI /auth/login later.
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);

    const user = email.toLowerCase();
    if (password === "demo1234" && user === "teacher@copycheck.test") return router.push("/teacher");
    if (password === "demo1234" && user === "student@copycheck.test") return setSuccess("Login successful. The student page is not built yet.");
    setError("Incorrect password. Please check your password and try again.");
  }

  return (
    <main className="min-h-svh bg-[#050a45] font-['Inter_Variable',sans-serif] text-[#0b0f4d] lg:grid lg:h-svh lg:place-items-center lg:overflow-hidden lg:bg-linear-100 lg:from-[#232fa0] lg:via-[#8d9df8] lg:via-60% lg:to-[#d3d8fd] lg:[--u:min(calc((100svh_-_32px)/1043),calc((100vw_-_32px)/1368))] lg:[--spacing:var(--u)]">
      <div className="relative lg:h-[calc(100svh_-_32px)] lg:max-h-[--spacing(1200)] lg:w-[min(calc(100vw_-_32px),1800px)] lg:overflow-hidden lg:rounded-[--spacing(32)] lg:bg-[#f6f7fd] lg:shadow-2xl lg:ring-2 lg:ring-white/30">
        {/* Desktop background shapes */}
        <svg className="absolute inset-0 hidden size-full lg:block" viewBox="0 0 1368 1043" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="navy" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#050a45" />
              <stop offset="0.55" stopColor="#0d1466" />
              <stop offset="1" stopColor="#1a2092" />
            </linearGradient>
            <linearGradient id="blob" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b55f5" />
              <stop offset="1" stopColor="#1c24a8" stopOpacity="0.35" />
            </linearGradient>
            <clipPath id="left">
              <path d="M0 0H694C676 90 662 210 662 350C662 520 680 660 679 800C678 900 664 975 651 1043H0Z" />
            </clipPath>
          </defs>
          <circle cx="1370" cy="15" r="230" fill="#eef0fd" stroke="#dcdefa" strokeWidth="5" />
          <circle cx="1345" cy="1185" r="270" fill="#c9c8fb" opacity="0.55" />
          <circle cx="1455" cy="1070" r="270" fill="#d6d3fc" opacity="0.6" />
          <g clipPath="url(#left)">
            <rect width="700" height="1043" fill="url(#navy)" />
            <path d="M0 0H625C450 140 200 180 0 310Z" fill="#232c9a" opacity="0.3" />
            <path d="M0 770C300 760 470 610 700 430V1043H0Z" fill="#1d279c" opacity="0.28" />
            <path d="M345 1043C440 940 470 700 700 668V1043Z" fill="url(#blob)" />
          </g>
        </svg>

        <div className="absolute top-41 right-41 hidden grid-cols-[repeat(5,--spacing(7))] gap-x-13.5 gap-y-11.5 lg:grid" aria-hidden="true">
          {Array.from({ length: 20 }, (_, i) => <i key={i} className="h-7 rounded-full bg-[#c4c6f5]" />)}
        </div>

        {/* Left panel */}
        <section className="mx-auto max-w-xl px-6 pt-7 pb-18 text-white lg:absolute lg:top-1/2 lg:left-[max(0px,calc((48%_-_--spacing(640))/2))] lg:m-0 lg:h-1043 lg:w-640 lg:max-w-none lg:-translate-y-1/2 lg:p-0">
          <div className="flex items-center gap-3.5 text-2xl font-bold lg:absolute lg:top-59 lg:left-65 lg:gap-22 lg:text-[length:--spacing(31)]">
            <span className="grid size-12 place-items-center rounded-xl bg-[#3b30f0] lg:size-63 lg:rounded-[--spacing(14)]">
              <DocCheck tick="#3b30f0" className="size-7 lg:size-38" />
            </span>
            CopyCheck
          </div>

          <svg className="absolute top-197 left-370 hidden h-260 w-235 lg:block" viewBox="0 0 235 260" aria-hidden="true">
            <defs>
              <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5565ee" />
                <stop offset="0.6" stopColor="#3340b8" />
                <stop offset="1" stopColor="#1a2280" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M52 8L172 0L228 58L208 240Q205 258 185 258L20 252Q0 250 3 230L32 28Q35 9 52 8Z" fill="url(#paper)" />
            <path d="M172 0L228 58L181 58Q169 57 170 45Z" fill="#7482f5" />
            <path d="M60 55H126M52 87H188M47 119H184M41 151H130" stroke="#1d2787" strokeWidth="10" strokeLinecap="round" />
            <circle cx="187" cy="196" r="45" fill="#6674ee" />
            <path d="M168 197l14 14 27-27" fill="none" stroke="#dfe3ff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          <h1 className="mt-7 text-[44px] font-extrabold tracking-tight lg:absolute lg:top-393 lg:left-65 lg:m-0 lg:text-[length:--spacing(74)]/[--spacing(90)]">
            Copy<span className="text-[#6f7dfb]">Check</span>
          </h1>
          <p className="mt-1.5 text-[17px]/[1.5] text-[#d9dcfa] lg:absolute lg:top-495 lg:left-65 lg:m-0 lg:text-[length:--spacing(28.5)]/[--spacing(34)] lg:whitespace-nowrap">
            Assignments and originality checks<br className="hidden lg:block" /> in one place
          </p>

          <ul className="absolute top-621 left-65 hidden flex-col gap-19 lg:flex">
            {features.map(({ Icon, title, text }) => (
              <li key={title} className="flex items-center gap-31">
                <span className="grid size-70 place-items-center rounded-[--spacing(16)] bg-[#4a55d6]/25 text-[#d5d9ff]">
                  <Icon className="size-39" />
                </span>
                <div>
                  <strong className="block text-[length:--spacing(21.5)] font-semibold">{title}</strong>
                  <small className="mt-4 block text-[length:--spacing(18.5)] text-[#aeb3e6]">{text}</small>
                </div>
              </li>
            ))}
          </ul>

          <footer className="absolute top-926 left-65 hidden w-490 items-center gap-12 border-t-2 border-[#3039a0] pt-28 text-[length:--spacing(17)] text-[#d0d4f8] lg:flex">
            <GraduationCap className="size-36 fill-[#99a3ff] text-[#99a3ff]" /> University Academic Integrity Portal
          </footer>
        </section>

        {/* Login card */}
        <form onSubmit={handleSubmit} noValidate
          className="relative -mt-10 flex min-h-[60svh] flex-col rounded-t-[28px] bg-[#fdfdff] px-6 pt-7 pb-10 md:mx-auto md:max-w-xl lg:absolute lg:top-1/2 lg:left-3/4 lg:m-0 lg:min-h-0 lg:w-[min(--spacing(620),44%)] lg:max-w-none lg:-translate-1/2 lg:rounded-[--spacing(30)] lg:px-38 lg:pt-28 lg:pb-34 lg:shadow-2xl lg:shadow-indigo-900/15 lg:[--spacing:min(calc((100svh_-_32px)/850),calc((100vw_-_32px)/1368),1.2px)]">
          <span className="grid size-20 shrink-0 place-items-center self-center rounded-full bg-[#e0defd] text-[#3a20d8] lg:size-113">
            <DocCheck tick="#e0defd" className="size-11 lg:size-62" />
          </span>
          <h2 className="mt-3 text-center text-3xl font-extrabold lg:mt-12 lg:text-[length:--spacing(44)]/[--spacing(52)]">Log in</h2>
          <p className="mt-2 text-center text-base text-[#3c417c] lg:mt-8 lg:text-[length:--spacing(20)]/[--spacing(29)]">
            Enter your university credentials to access<br className="hidden lg:block" /> your courses and submissions.
          </p>

          <label htmlFor="email" className={label}><Mail className={icon} /> Email</label>
          <div className={`${field} lg:h-59`}>
            <Mail className={icon} />
            <input id="email" type="email" autoComplete="email" placeholder="you@university.edu" className={input}
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <label htmlFor="password" className={label}><Lock className={icon} /> Password</label>
          <div className={`${field} lg:h-53`}>
            <input id="password" type={show ? "text" : "password"} autoComplete="current-password"
              placeholder="Enter your password" className={input}
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
              className="cursor-pointer rounded p-1 text-[#1d2266] focus-visible:outline-2 focus-visible:outline-indigo-500">
              {show ? <Eye className={icon} /> : <EyeOff className={icon} />}
            </button>
          </div>

          <div aria-live="polite" className="min-h-14 pt-3 text-sm lg:min-h-54 lg:pt-12 lg:text-[length:max(12px,--spacing(17))]/[1.25]">
            {error && (
              <p className="flex gap-2 text-[#d70f45] lg:gap-9">
                <CircleAlert className="size-5 shrink-0 fill-[#d70f45] text-white lg:size-21" /> {error}
              </p>
            )}
            {success && <p className="text-green-700">{success}</p>}
          </div>

          <button type="submit" disabled={loading}
            className="relative mt-2 flex h-14 shrink-0 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-linear-100 from-[#3b20d6] via-[#3219cf] to-[#6a35f5] text-lg font-semibold text-white shadow-lg shadow-indigo-700/25 transition hover:-translate-y-px hover:brightness-110 focus-visible:outline-3 focus-visible:outline-indigo-400 disabled:cursor-wait disabled:opacity-70 lg:mt-13 lg:h-62 lg:gap-16 lg:rounded-[--spacing(16)] lg:text-[length:--spacing(20)]">
            <LogIn className="size-6 lg:size-28" />
            {loading ? "Logging in..." : "Log In"}
            <ArrowRight className="absolute right-5 size-6 lg:right-22 lg:size-28" />
          </button>

          <div className="mt-5 flex items-center gap-4 text-sm font-semibold text-[#3c417c] before:h-0.5 before:flex-1 before:bg-[#dfe0f6] after:h-0.5 after:flex-1 after:bg-[#dfe0f6] lg:mt-21 lg:gap-19 lg:text-[length:--spacing(16)]">
            OR
          </div>
          <div className="mt-3 flex min-h-14 items-center justify-center gap-3 rounded-xl border-2 border-[#dfe0f8] p-2 text-center text-sm font-semibold lg:mt-13 lg:min-h-58 lg:gap-14 lg:rounded-[--spacing(14)] lg:text-[length:--spacing(17)]">
            <GraduationCap className="size-6 shrink-0 fill-[#1d1a9c] text-[#1d1a9c] lg:size-30" />
            Accounts are created by your teacher
          </div>
        </form>
      </div>
    </main>
  );
}