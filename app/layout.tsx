import type { Metadata } from "next";
import { Inter, Noto_Sans_KR, Syne, Instrument_Serif } from "next/font/google";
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

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MARU. — TOPIK Speaking & IBT AI",
  description:
    "Practice the real 2027 TOPIK Speaking Task 6 and TOPIK II IBT Q53 Writing format in your browser and get instant AI rubric feedback with native Korean corrections.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoSansKr.variable} ${syne.variable} ${instrumentSerif.variable}`}
    >
      <body className="min-h-screen bg-[#F5F3EE] font-sans text-[#141413] antialiased selection:bg-[#141413] selection:text-[#F5F3EE]">
        {children}
      </body>
    </html>
  );
}
