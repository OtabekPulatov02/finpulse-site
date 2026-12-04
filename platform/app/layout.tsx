import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./admin/admin.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
export const metadata: Metadata = { title: { default: "FinPulse Admin", template: "%s · FinPulse Admin" }, robots: { index: false, follow: false }, icons: { icon: "/assets/favicon.svg" } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={inter.variable}>
      <body className="adm">{children}</body>
    </html>
  );
}
