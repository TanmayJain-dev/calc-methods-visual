import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { KatexLoader } from "../components/KatexLoader";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CalcMethods Visual • ES-201 Units 1 & 2 Exam Engine",
  description: "Interactive visual learning engine and past year question solver for Computational Methods (ES-201) at GGSIPU / MAIT.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <head>
        <KatexLoader />
      </head>
      <body className="min-h-full flex flex-col bg-[#09090b] text-zinc-100">{children}</body>
    </html>
  );
}
