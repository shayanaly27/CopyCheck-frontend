"use client";

import Link from "next/link"
import { useEffect, useState } from "react";
import { api, clearSession } from "@/lib/api";
import { usePathname } from "next/navigation";
import { ChartColumn, ChevronRight, FileText, GraduationCap, LayoutGrid, LogOut, SquareCheckBig, User, type LucideIcon } from "lucide-react";

type SidebarNavItem = {
  label: string;
  href: string;
  Icon: LucideIcon;
  activePrefix?: string;
  activePrefixes?: string[];
};

type SidebarProps = {
  navItems?: SidebarNavItem[];
  profileName?: string;
  profileRole?: string;
  onProfileClick?: () => void;
};

const teacherNav: SidebarNavItem[] = [
  { label: "Dashboard", href: "/teacher", Icon: LayoutGrid },
  { label: "Classes", href: "/teacher/classes", Icon: GraduationCap },
  { label: "Assignments", href: "/teacher/assignments", Icon: FileText },
  { label: "Results", href: "/teacher/results", Icon: ChartColumn },
];

export default function Sidebar({
  navItems = teacherNav,
  profileName,
  profileRole,
  onProfileClick,
}: SidebarProps) {
  const path = usePathname();
  const [currentName, setCurrentName] = useState("");
  useEffect(() => { if (profileName) return; let alive = true; api.me().then((user) => { if (alive) setCurrentName(user.full_name); }).catch(() => undefined); return () => { alive = false; }; }, [profileName]);
  const displayName = profileName ?? (currentName || "Account");
  const displayRole = profileRole ?? (navItems === teacherNav ? "Faculty Instructor" : "Student");
  const profileDetails = (
    <>
      <span className="grid size-[calc(var(--u)*48)] shrink-0 place-items-center rounded-full bg-white/25 text-white"><User className="size-[60%] fill-white" /></span>
      <div className="whitespace-nowrap">
        <b className="block text-[length:max(12px,calc(var(--u)*15))] text-white">{displayName}</b>
        <small className="block text-[length:max(10px,calc(var(--u)*13))]">{displayRole}</small>
      </div>
      <ChevronRight className="ml-auto size-[calc(var(--u)*18)]" />
    </>
  );

  return (
    <aside className="relative flex shrink-0 flex-col overflow-hidden bg-linear-170 from-[#141a6b] via-[#070b3c] to-[#111873] p-4 text-indigo-200 lg:w-[calc(var(--u)*267)] lg:rounded-[calc(var(--u)*28)] lg:px-[calc(var(--u)*15)] lg:py-[calc(var(--u)*34)]">
      <svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 267 1068" preserveAspectRatio="none" aria-hidden="true">
        <path d="M267 350C230 450 80 470 0 580V760C60 620 200 620 267 540Z" fill="#2a35b8" opacity=".25" />
        <path d="M267 540C200 620 60 640 0 790V900C80 760 210 760 267 700Z" fill="#2430a8" opacity=".18" />
        <path d="M267 900C180 940 110 1020 90 1068H267Z" fill="#3a46d0" opacity=".25" />
      </svg>

      <div className="relative flex items-center gap-[calc(var(--u)*18)] px-[calc(var(--u)*12)] text-[length:max(19px,calc(var(--u)*26))] font-bold text-white">
        <span className="grid size-[max(40px,calc(var(--u)*60))] place-items-center rounded-[calc(var(--u)*16)] bg-linear-135 from-[#5b45f5] to-[#3624d0] shadow-lg">
          <SquareCheckBig className="size-[55%]" />
        </span>
        CopyCheck
      </div>

      <nav className="relative mt-4 flex gap-1 overflow-x-auto lg:mt-[calc(var(--u)*42)] lg:flex-col lg:gap-[calc(var(--u)*8)]">
        {navItems.map(({ label, href, Icon, activePrefix, activePrefixes }) => {
          const active = path === href ||
            (href !== "/teacher" && href !== "/student" && path.startsWith(`${href}/`)) ||
            Boolean(activePrefix && path.startsWith(activePrefix)) || Boolean(activePrefixes?.some((prefix) => path.startsWith(prefix)));

          return (
            <Link key={href} href={href}
              className={`flex h-[max(40px,calc(var(--u)*60))] shrink-0 items-center gap-[calc(var(--u)*22)] rounded-[calc(var(--u)*16)] px-[max(12px,calc(var(--u)*24))] text-[length:max(13px,calc(var(--u)*18))] transition hover:bg-white/10 ${active ? "border-l-4 border-[#8b7cff] bg-linear-90 from-[#20198f] to-[#3327bd] font-semibold text-white shadow-lg shadow-indigo-950/50" : ""}`}>
              <Icon className="hidden size-[calc(var(--u)*27)] stroke-[2.5] lg:block" /> {label}
            </Link>
          );
        })}
      </nav>

      <div className="relative mt-auto hidden lg:block">
        {onProfileClick ? (
          <button type="button" onClick={onProfileClick} aria-haspopup="dialog"
            className="flex w-full cursor-pointer items-center gap-[calc(var(--u)*12)] border-y border-white/15 bg-transparent px-[calc(var(--u)*8)] py-[calc(var(--u)*22)] text-left transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300">
            {profileDetails}
          </button>
        ) : (
          <div className="flex items-center gap-[calc(var(--u)*12)] border-y border-white/15 px-[calc(var(--u)*8)] py-[calc(var(--u)*22)]">
            {profileDetails}
          </div>
        )}
        <Link href="/" onClick={clearSession} className="mt-[calc(var(--u)*10)] flex h-[calc(var(--u)*56)] items-center gap-[calc(var(--u)*22)] px-[calc(var(--u)*24)] text-[length:max(12px,calc(var(--u)*16))]">
          <LogOut className="size-[calc(var(--u)*25)]" /> Log out
        </Link>
      </div>
    </aside>
  );
}






