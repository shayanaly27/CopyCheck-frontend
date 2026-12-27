import { Suspense, type ReactNode } from "react";
import AuthGuard from "@/components/AuthGuard";

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}><AuthGuard role="teacher">{children}</AuthGuard></Suspense>;
}
