import { Suspense, type ReactNode } from "react";
import AuthGuard from "@/components/AuthGuard";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}><AuthGuard role="student">{children}</AuthGuard></Suspense>;
}
