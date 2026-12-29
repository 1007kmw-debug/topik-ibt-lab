import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BetaFeedbackForm } from "@/components/BetaFeedbackForm";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "MARU. — 10-Spot Beta Program",
  description:
    "Try a free TOPIK Speaking or IBT Writing set, leave an honest review, and claim a free 2027 Exam Pass at launch.",
};

export default function BetaPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F3EE] text-[#141413]">
      <header className="sticky top-0 z-40 h-16 w-full border-b border-[#E4E2DC] bg-[#F5F3EE]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413]"
          >
            <span className="font-brand text-[20px] font-extrabold tracking-[-0.03em] text-[#141413] sm:text-[22px]">
              MARU.
            </span>
            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px bg-[#D5D2C9] sm:inline-block"
            />
            <span className="hidden text-[12px] font-medium text-[#575550] sm:inline-block">
              TOPIK Speaking &amp; IBT AI
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex shrink-0 items-center gap-4 sm:gap-5"
          >
            <Link
              href="/"
              className="hidden text-[13.5px] font-medium text-[#575550] transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413] sm:inline-block"
            >
              Home
            </Link>
            <Link
              href="/practice"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#141413] px-4 text-[13px] font-medium whitespace-nowrap text-[#F5F3EE] transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
            >
              <span>Start Free</span>
              <span aria-hidden="true">→</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[780px] flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#575550] transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Back to MARU</span>
        </Link>

        {/* Editorial Program Card */}
        <section className="relative mt-5 overflow-hidden rounded-2xl border border-[#D9A760]/30 bg-gradient-to-br from-[#1B1A18] via-[#141413] to-[#211C16] p-6 text-[#F5F3EE] shadow-[0_20px_50px_-24px_rgba(20,20,19,0.55)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(217,167,96,0.2)_0%,rgba(217,167,96,0.05)_48%,transparent_72%)] blur-2xl"
          />

          <div className="relative z-10">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#D9A760]/35 bg-[#D9A760]/15 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-[0.12em] text-[#E8C58E] uppercase">
              10-SPOT BETA PROGRAM · FREE 2027 PASS
            </span>

            <h1 className="mt-4 font-display text-[32px] leading-[1.08] font-normal tracking-[-0.025em] text-[#F5F3EE] sm:text-[42px]">
              Leave an honest review.{" "}
              <span className="italic text-[#F5E6CC]">Unlock 2027 free.</span>
            </h1>

            <p className="mt-3.5 max-w-[640px] text-[14.5px] leading-[1.65] text-[#D6D3CB] sm:text-[15.5px]">
              10-Spot Beta Program · Try at least 1 free Writing or Speaking
              set, leave an honest review below, and receive the full 2027 Exam
              Pass ($39 value) free at launch.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-[12.5px] text-[#A8A49C]">
              <span>Haven&apos;t tried a set yet?</span>
              <Link
                href="/practice?mode=speaking"
                className="inline-flex items-center gap-1 font-medium text-[#E8C58E] underline-offset-4 transition-colors hover:text-[#F5E6CC] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C58E]"
              >
                <span>Try Speaking Task 6</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/practice?mode=writing"
                className="inline-flex items-center gap-1 font-medium text-[#E8C58E] underline-offset-4 transition-colors hover:text-[#F5E6CC] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C58E]"
              >
                <span>Try Writing Q53</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        <div className="mt-6 sm:mt-8">
          <BetaFeedbackForm />
        </div>
      </main>

      <SiteFooter variant="default" />
    </div>
  );
}
