import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Go2 Solutions — CBAM Compliance Dashboard",
  description:
    "Instant CBAM embedded-emissions and certificate-cost estimates for aluminium exporters shipping to the EU.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <header className="border-b border-border">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-teal-700 text-sm font-bold text-white">
                G2
              </span>
              <span className="text-sm font-semibold tracking-tight text-slate-100">
                Go2 Solutions
              </span>
            </Link>
            <nav className="flex items-center gap-5 text-sm text-slate-300">
              <Link href="/dashboard" className="hover:text-white">
                Dashboard
              </Link>
              <Link href="/report" className="hover:text-white">
                Report
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
