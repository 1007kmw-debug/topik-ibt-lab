import type { Metadata } from "next";
import { Inter, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TOPIK IBT Lab — Speaking & Q53 Writing Simulator",
  description:
    "Practice TOPIK Speaking Task 4 (AI Voice) and TOPIK II IBT Q53 Writing (200–300 chars) with realistic exam timers, live tracking, and structured coaching feedback.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoSansKr.variable}`}>
      <body className="min-h-screen bg-[#F8F9FB] font-sans text-[#111827] antialiased selection:bg-[#DBEAFE] selection:text-[#1E3A8A]">
        {children}
      </body>
    </html>
  );
}
