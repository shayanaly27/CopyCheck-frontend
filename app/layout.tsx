import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CopyCheck | Log in",
  description: "Assignments and originality checks in one place",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}