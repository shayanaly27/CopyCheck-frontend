"use client";

import { ChartColumn, GraduationCap } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { useOpenStudentProfile } from "@/components/StudentProfile";

const studentNav = [
  { label: "My Courses", href: "/student", Icon: GraduationCap, activePrefixes: ["/student/courses", "/student/assignments"] },
  { label: "Results", href: "/student/results", Icon: ChartColumn, activePrefixes: ["/student/results"] },
];

export default function StudentSidebar() {
  const openProfile = useOpenStudentProfile();
  return <Sidebar navItems={studentNav} profileName="Ali Khan" profileRole="Student" onProfileClick={openProfile} />;
}