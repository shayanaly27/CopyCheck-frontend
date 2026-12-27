import "@fontsource-variable/inter";
import StudentSidebar from "./StudentSidebar";
import { StudentProfileProvider } from "./StudentProfile";

/* Makes Tailwind's spacing and text sizes follow the screen size on desktop */
const scale = [
  "lg:[--spacing:calc(var(--u)*3.5)]",
  "lg:[--text-sm:calc(var(--u)*13)]",
  "lg:[--text-base:calc(var(--u)*14)]",
  "lg:[--text-lg:calc(var(--u)*16)]",
  "lg:[--text-xl:calc(var(--u)*18)]",
  "lg:[--text-2xl:calc(var(--u)*21)]",
  "lg:[--text-3xl:calc(var(--u)*27)]",
  "lg:[--text-4xl:calc(var(--u)*34)]",
  "lg:[--text-6xl:calc(var(--u)*44)]",
  "lg:text-[length:calc(var(--u)*14)]",
].join(" ");

export default function StudentShell({ children }: { children: React.ReactNode }) {
  return (
    <StudentProfileProvider>
      <div className={`min-h-svh bg-linear-120 from-[#2a2fa8] via-[#8d92f7] to-[#d5dbff] font-['Inter_Variable',sans-serif] text-[#0e1248] [--u:1px] lg:h-svh lg:overflow-hidden lg:p-[calc(var(--u)*20)] lg:[--u:min(calc(100vw/1390),calc(100svh/940))] ${scale}`}>
        <div className="flex min-h-svh flex-col overflow-hidden bg-[#eeeefe] lg:h-full lg:min-h-0 lg:flex-row lg:rounded-[calc(var(--u)*28)] lg:shadow-2xl">
          <StudentSidebar />
          <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 lg:p-10">{children}</main>
        </div>
      </div>
    </StudentProfileProvider>
  );
}