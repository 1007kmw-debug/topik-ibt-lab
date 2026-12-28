import Link from "next/link";
import { EarlyBirdCard } from "@/components/EarlyBirdCard";
import { ExamCountdownBar } from "@/components/ExamCountdownBar";

const WAVEFORM_BARS = [
  24, 44, 68, 38, 86, 54, 96, 62, 42, 78, 52, 90, 48, 34, 22,
] as const;

const SCORE_BARS = [
  {
    label: "Task Completion",
    score: "6/7",
    width: "85.7%",
    color: "bg-[#1D4ED8]",
  },
  {
    label: "Structure",
    score: "6/7",
    width: "85.7%",
    color: "bg-[#059669]",
  },
  {
    label: "Naturalness & Grammar",
    score: "14/16",
    width: "87.5%",
    color: "bg-[#D97706]",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F3EE] text-[#141413]">
      {/* Full-Bleed Editorial Photo Hero */}
      <section className="relative flex min-h-[92svh] w-full flex-col justify-between overflow-hidden bg-[#141413] text-[#F5F3EE]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-stage.webp"
          alt=""
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-bottom"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#141413]/60 via-[#141413]/35 to-[#141413]/80"
        />

        {/* Transparent Overlay Header */}
        <header className="relative z-10 h-16 w-full sm:h-20">
          <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8">
            <Link
              href="/"
              className="flex min-w-0 shrink-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5F3EE]"
            >
              <span className="font-brand text-[21px] font-extrabold tracking-[-0.03em] text-[#F5F3EE] sm:text-[23px]">
                MARU.
              </span>
              <span
                aria-hidden="true"
                className="hidden h-3.5 w-px bg-[#F5F3EE]/25 md:inline-block"
              />
              <span className="hidden text-[12px] font-medium text-[#E4E2DC]/85 md:inline-block">
                TOPIK Speaking &amp; IBT AI
              </span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="flex shrink-0 items-center gap-5 sm:gap-6"
            >
              <Link
                href="/practice?mode=speaking"
                className="hidden text-[13.5px] font-medium text-[#E4E2DC] transition-colors hover:text-[#F5F3EE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5F3EE] sm:inline-block"
              >
                Speaking
              </Link>
              <Link
                href="/practice?mode=writing"
                className="hidden text-[13.5px] font-medium text-[#E4E2DC] transition-colors hover:text-[#F5F3EE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5F3EE] sm:inline-block"
              >
                Writing
              </Link>
              <Link
                href="/practice"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#F5F3EE] px-4 text-[13px] font-medium whitespace-nowrap text-[#141413] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F3EE]"
              >
                <span>Start Free</span>
                <span aria-hidden="true">→</span>
              </Link>
            </nav>
          </div>
        </header>

        {/* Centered Hero Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-1 flex-col items-center justify-center px-5 py-12 text-center sm:px-8 sm:py-16">
          <div className="mb-7 inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-[#F5F3EE]/25 bg-[#141413]/35 px-3.5 py-1.5 text-[12px] font-medium text-[#F5F3EE]/95 backdrop-blur-md sm:px-4 sm:text-[12.5px]">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0"
            >
              <g transform="rotate(33.7 12 12)">
                <path
                  d="M12 12a4.75 4.75 0 0 1-9.5 0 9.5 9.5 0 0 1 19 0 4.75 4.75 0 0 0-9.5 0Z"
                  fill="#FF7A7A"
                />
                <path
                  d="M12 12a4.75 4.75 0 0 1 9.5 0 9.5 9.5 0 0 1-19 0 4.75 4.75 0 0 0 9.5 0Z"
                  fill="#6CB8FF"
                />
                <path
                  d="M2.5 12a4.75 4.75 0 0 0 9.5 0 4.75 4.75 0 0 1 9.5 0"
                  fill="none"
                  stroke="#FFF7F7"
                  strokeOpacity="0.35"
                  strokeWidth="0.6"
                />
              </g>
              <circle
                cx="12"
                cy="12"
                r="9.75"
                fill="none"
                stroke="#FFF7F7"
                strokeOpacity="0.38"
                strokeWidth="0.85"
              />
            </svg>
            <span>TOPIK Speaking · IBT Writing Q53 · Free AI Rubric</span>
          </div>

          <h1 className="font-display text-[36px] leading-[1.03] font-normal tracking-[-0.03em] text-[#F5F3EE]/90 sm:text-[60px] md:text-[74px] lg:text-[88px]">
            <span className="block">
              Master{" "}
              <span className="inline-block bg-[linear-gradient(125deg,#FF7A7A_0%,#FFF7F7_48%,#6CB8FF_100%)] bg-clip-text pr-[0.02em] text-transparent drop-shadow-[0_2px_18px_rgba(255,255,255,0.12)]">
                TOPIK
              </span>
            </span>
            <span className="block">
              <span className="pr-[0.03em] text-[#FFFFFF] italic">
                Speaking
              </span>{" "}
              <span className="text-[#E4E2DC]/85">&amp;</span>{" "}
              <span className="pr-[0.03em] text-[#FFFFFF] italic">
                IBT Writing
              </span>
              .
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-[820px] text-[15.5px] leading-[1.65] text-balance text-[#E4E2DC]/75 sm:mt-6 sm:text-[17.5px]">
            Practice exam-style 2027 TOPIK Speaking &amp; IBT Writing graded on{" "}
            <span className="font-medium text-[#F5F3EE] underline decoration-[#F5F3EE]/35 decoration-[1px] underline-offset-[5px] sm:whitespace-nowrap">
              official NIIED rubrics
            </span>
            ,<br className="hidden lg:inline" /> with feedback in{" "}
            <span className="font-medium text-[#F5F3EE] underline decoration-[#F5F3EE]/35 decoration-[1px] underline-offset-[5px] sm:whitespace-nowrap">
              5 languages
            </span>{" "}
            and{" "}
            <span className="font-medium text-[#F5F3EE] underline decoration-[#F5F3EE]/35 decoration-[1px] underline-offset-[5px] sm:whitespace-nowrap">
              instant native corrections
            </span>
            .
          </p>

          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:gap-3.5">
            <Link
              href="/practice?mode=speaking"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F5F3EE] px-7 text-[14px] font-medium text-[#141413] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F3EE] sm:w-auto"
            >
              <span>Start Speaking Practice</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/practice?mode=writing"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#F5F3EE]/40 bg-[#141413]/25 px-7 text-[14px] font-medium text-[#F5F3EE] backdrop-blur-md transition-colors hover:border-[#F5F3EE]/75 hover:bg-[#F5F3EE]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F3EE] sm:w-auto"
            >
              <span>Try IBT Writing</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <p className="mt-4 text-xs tracking-wide text-white/75 sm:mt-5 sm:text-sm">
            4 Free Practice Sets{" "}
            <span aria-hidden="true" className="mx-0.5 text-[#F5F3EE]/45">
              ·
            </span>{" "}
            No Sign-up{" "}
            <span aria-hidden="true" className="mx-0.5 text-[#F5F3EE]/45">
              ·
            </span>{" "}
            5 Languages
          </p>

          <ExamCountdownBar />
        </div>

        {/* Bottom Scroll Cue */}
        <div className="relative z-10 pt-2 pb-7 text-center sm:pb-9">
          <a
            href="#preview"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] text-[#E4E2DC]/85 uppercase transition-colors hover:text-[#F5F3EE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5F3EE]"
          >
            <span>SCROLL TO EXPLORE</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      <main className="flex-1 bg-[#F5F3EE]">
        {/* Section 01: Why MARU */}
        <section
          id="preview"
          aria-labelledby="section-why-maru"
          className="mx-auto w-full max-w-[1080px] px-5 pt-16 pb-14 sm:px-8 sm:pt-24 sm:pb-20"
        >
          <div>
            <p className="font-mono text-[11.5px] font-semibold tracking-[0.14em] text-[#575550] uppercase">
              01 · WHY MARU
            </p>
            <h2
              id="section-why-maru"
              className="mt-3 font-display text-[32px] leading-[1.1] font-normal tracking-[-0.025em] text-[#141413] sm:text-[42px] lg:text-[48px]"
            >
              MARU (
              <span className="font-kr text-[0.78em] font-medium tracking-[-0.02em]">
                마루
              </span>
              ) means &ldquo;the highest peak&rdquo; in Korean.
            </h2>
            <p className="mt-4 max-w-[700px] text-[15px] leading-[1.7] text-[#575550] sm:text-[16.5px]">
              Whether you&rsquo;re aiming for TOPIK Level 6, a Korean university
              scholarship, or your next chapter in Seoul, reaching the top takes
              more than memorizing vocabulary. MARU gives you real exam pressure
              and exact native feedback—so every practice session moves your
              score up.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            <div className="rounded-2xl border border-[#E4E2DC] bg-white p-5 sm:p-6">
              <p className="font-mono text-[11px] font-medium text-[#8C8982] tabular-nums">
                01
              </p>
              <h3 className="mt-3 text-[16.5px] font-semibold tracking-[-0.02em] text-[#141413]">
                Official NIIED Rubrics
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#575550]">
                Exact 200-pt Speaking &amp; 30-pt Q53 (
                <span className="font-mono text-[13px] font-medium text-[#141413] tabular-nums">
                  7 + 7 + 16
                </span>
                ) scoring.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E2DC] bg-white p-5 sm:p-6">
              <p className="font-mono text-[11px] font-medium text-[#8C8982] tabular-nums">
                02
              </p>
              <h3 className="mt-3 text-[16.5px] font-semibold tracking-[-0.02em] text-[#141413]">
                Line-by-Line Deductions
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#575550]">
                See exact{" "}
                <span className="font-mono text-[13px] font-medium text-[#141413] tabular-nums">
                  -1 / -2 pt
                </span>{" "}
                reasons and native Korean rewrites.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E2DC] bg-white p-5 sm:p-6">
              <p className="font-mono text-[11px] font-medium text-[#8C8982] tabular-nums">
                03
              </p>
              <h3 className="mt-3 text-[16.5px] font-semibold tracking-[-0.02em] text-[#141413]">
                5 Feedback Languages
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#575550]">
                Detailed explanations in EN · 日本語 · 中文 · Tiếng Việt ·
                Bahasa ID.
              </p>
            </div>
          </div>
        </section>

        {/* Section 02: Live AI Feedback Preview on Warm Editorial Paper */}
        <section
          id="live-feedback"
          aria-labelledby="section-live-feedback"
          className="mx-auto w-full max-w-[1080px] px-5 pb-14 sm:px-8 sm:pb-20"
        >
          <div className="border-t border-[#E4E2DC] pt-14 sm:pt-20">
            <div className="mb-8 sm:mb-10">
              <p className="font-mono text-[11.5px] font-semibold tracking-[0.14em] text-[#575550] uppercase">
                02 · LIVE AI FEEDBACK
              </p>
              <h2
                id="section-live-feedback"
                className="mt-3 font-display text-[32px] leading-[1.1] font-normal tracking-[-0.025em] text-[#141413] sm:text-[42px] lg:text-[48px]"
              >
                See exactly why you lost points—in seconds.
              </h2>
              <p className="mt-3.5 max-w-[660px] text-[15px] leading-[1.65] text-[#575550] sm:text-[16px]">
                Every response is broken down into pronunciation rules, rubric
                sub-scores, and side-by-side native Korean diffs.
              </p>
            </div>

            <div className="w-full">
            <div className="rounded-2xl border border-[#141413]/15 bg-[#141413] p-2.5 shadow-2xl sm:p-3.5">
              <div className="overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#F5F3EE] text-left">
                {/* Window Title Bar */}
                <div className="flex items-center justify-between gap-2 border-b border-[#E4E2DC] bg-white px-3.5 py-2.5 sm:px-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      aria-hidden="true"
                      className="flex shrink-0 items-center gap-1.5"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[#E4E2DC]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#E4E2DC]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#E4E2DC]" />
                    </div>
                    <p className="truncate text-[11.5px] font-medium text-[#575550] sm:text-[12px]">
                      <span className="font-brand font-extrabold tracking-[-0.03em] text-[#141413]">
                        MARU.
                      </span>{" "}
                      · Live AI Feedback Preview
                    </p>
                  </div>
                  <span className="hidden shrink-0 rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-0.5 text-[10.5px] font-medium text-[#575550] sm:inline-flex">
                    Instant Rubric
                  </span>
                </div>

                {/* 2-Column Live Product Preview */}
                <div className="grid grid-cols-1 gap-3 p-3 sm:p-4 md:grid-cols-2 md:gap-4">
                  {/* Left Column: Speaking Task 6 Preview */}
                  <div className="flex min-w-0 flex-col justify-between gap-3.5 rounded-xl border border-[#E4E2DC] bg-white p-3.5 sm:p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-[#575550] tabular-nums">
                        Task 6 · 70s Prep / 80s Speak
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-[#575550]">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8]"
                        />
                        AI Voice
                      </span>
                    </div>

                    {/* Minimal Dark Recording Strip */}
                    <div className="flex items-center justify-between gap-3 rounded-lg bg-[#141413] px-3.5 py-3">
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-[#DC2626]"
                        />
                        <span className="font-mono text-[12px] font-medium text-white tabular-nums">
                          00:48
                        </span>
                      </div>
                      <div
                        aria-hidden="true"
                        className="flex h-8 min-w-0 flex-1 items-center justify-end gap-1"
                      >
                        {WAVEFORM_BARS.map((height, idx) => (
                          <span
                            key={idx}
                            style={{ height: `${height}%` }}
                            className={`w-1 shrink-0 rounded-full ${
                              idx === 4 || idx === 6 || idx === 11
                                ? "bg-[#60A5FA]"
                                : "bg-white/80"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Korean Snippet & Inline Pronunciation Badge */}
                    <div className="rounded-lg border border-[#E4E2DC] bg-[#F5F3EE] p-3">
                      <p className="text-[10.5px] font-semibold tracking-[0.05em] text-[#575550] uppercase">
                        Pronunciation &amp; Liaison
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="font-kr text-[13.5px] font-semibold text-[#141413]">
                          전자책 이용자가 많아졌습니다
                        </span>
                        <span className="font-kr inline-flex items-center rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[11.5px] font-semibold text-[#1D4ED8]">
                          [마나젇씀니다]
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: AI Score & Native Diff Preview */}
                  <div className="flex min-w-0 flex-col justify-between gap-3.5 rounded-xl border border-[#E4E2DC] bg-white p-3.5 sm:p-4">
                    {/* Score Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10.5px] font-semibold tracking-[0.05em] text-[#575550] uppercase">
                          IBT Writing · Q53
                        </p>
                        <div className="mt-0.5 flex items-baseline gap-1.5">
                          <span className="text-[28px] leading-none font-bold tracking-[-0.03em] text-[#141413] tabular-nums">
                            26
                          </span>
                          <span className="text-[14px] font-medium text-[#8C8982] tabular-nums">
                            / 30
                          </span>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#059669]">
                        Est. Level 6 (Q53)
                      </span>
                    </div>

                    {/* 3 Thin Horizontal Score Bars */}
                    <div className="space-y-2">
                      {SCORE_BARS.map((bar) => (
                        <div key={bar.label} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11.5px]">
                            <span className="font-medium text-[#575550]">
                              {bar.label}
                            </span>
                            <span className="shrink-0 font-mono font-semibold text-[#141413] tabular-nums">
                              {bar.score}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EAE7E0]">
                            <div
                              className={`h-full rounded-full ${bar.color}`}
                              style={{ width: bar.width }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Inline Native Diff Box */}
                    <div className="rounded-lg border border-[#E4E2DC] bg-[#F5F3EE] p-2.5">
                      <p className="text-[10.5px] font-semibold tracking-[0.05em] text-[#575550] uppercase">
                        Native Diff
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[12px]">
                        <span className="font-kr rounded border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 font-medium text-[#991B1B] line-through decoration-[#DC2626]/70">
                          전자책이 증가했다
                        </span>
                        <span aria-hidden="true" className="text-[#8C8982]">
                          →
                        </span>
                        <span className="font-kr rounded border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 font-semibold text-[#065F46]">
                          전자책 이용률이 크게 증가하였다
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="mx-auto h-2 w-[90%] rounded-b-xl bg-gradient-to-b from-[#2B2B28] to-[#141413] shadow-[0_14px_24px_-6px_rgba(20,20,19,0.28)]"
            />
          </div>
          </div>
        </section>

        {/* Section 03: Scannable 2-Column Module Cards */}
        <section
          id="exam-rooms"
          aria-labelledby="section-exam-rooms"
          className="mx-auto w-full max-w-[1080px] px-5 pb-14 sm:px-8 sm:pb-20"
        >
          <div className="border-t border-[#E4E2DC] pt-14 sm:pt-20">
            <div className="mb-8 sm:mb-10">
              <p className="font-mono text-[11.5px] font-semibold tracking-[0.14em] text-[#575550] uppercase">
                03 · START PRACTICING
              </p>
              <h2
                id="section-exam-rooms"
                className="mt-3 font-display text-[32px] leading-[1.1] font-normal tracking-[-0.025em] text-[#141413] sm:text-[42px] lg:text-[48px]"
              >
                Choose your TOPIK exam room.
              </h2>
              <p className="mt-3.5 max-w-[600px] text-[15px] leading-[1.65] text-[#575550] sm:text-[16px]">
                No sign-up required. Pick a mode and get graded right away.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {/* Card 1: Speaking Task 6 */}
            <Link
              href="/practice?mode=speaking"
              className="group flex flex-col justify-between rounded-2xl border border-[#E4E2DC] bg-white p-6 transition-colors hover:border-[#141413]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:p-7"
            >
              <div>
                <div className="mb-5 flex h-24 items-center justify-between overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#F5F3EE] px-5">
                  <svg
                    viewBox="0 0 220 56"
                    className="h-12 w-full max-w-[220px]"
                    aria-hidden="true"
                  >
                    <line
                      x1="0"
                      y1="28"
                      x2="220"
                      y2="28"
                      stroke="#E4E2DC"
                      strokeWidth="1"
                    />
                    <rect x="8" y="21" width="5" height="14" rx="2.5" fill="#141413" opacity="0.22" />
                    <rect x="20" y="14" width="5" height="28" rx="2.5" fill="#141413" opacity="0.4" />
                    <rect x="32" y="19" width="5" height="18" rx="2.5" fill="#141413" opacity="0.3" />
                    <rect x="44" y="9" width="5" height="38" rx="2.5" fill="#141413" opacity="0.72" />
                    <rect x="56" y="16" width="5" height="24" rx="2.5" fill="#141413" opacity="0.45" />
                    <rect x="68" y="5" width="5" height="46" rx="2.5" fill="#1D4ED8" />
                    <rect x="80" y="13" width="5" height="30" rx="2.5" fill="#141413" opacity="0.65" />
                    <rect x="92" y="18" width="5" height="20" rx="2.5" fill="#141413" opacity="0.35" />
                    <rect x="104" y="10" width="5" height="36" rx="2.5" fill="#141413" opacity="0.8" />
                    <rect x="116" y="15" width="5" height="26" rx="2.5" fill="#141413" opacity="0.5" />
                    <rect x="128" y="8" width="5" height="40" rx="2.5" fill="#1D4ED8" opacity="0.85" />
                    <rect x="140" y="17" width="5" height="22" rx="2.5" fill="#141413" opacity="0.42" />
                    <rect x="152" y="12" width="5" height="32" rx="2.5" fill="#141413" opacity="0.6" />
                    <rect x="164" y="20" width="5" height="16" rx="2.5" fill="#141413" opacity="0.3" />
                    <rect x="176" y="15" width="5" height="26" rx="2.5" fill="#141413" opacity="0.48" />
                    <rect x="188" y="22" width="5" height="12" rx="2.5" fill="#141413" opacity="0.22" />
                    <rect x="200" y="24" width="5" height="8" rx="2.5" fill="#141413" opacity="0.16" />
                  </svg>
                  <span className="shrink-0 font-mono text-[11px] font-medium text-[#8C8982] tabular-nums">
                    01
                  </span>
                </div>

                <h3 className="text-[22px] leading-snug font-semibold tracking-[-0.025em] text-[#141413]">
                  TOPIK Speaking · Task 6
                </h3>

                <p className="mt-2 text-[14.5px] leading-[1.6] text-[#575550]">
                  Record live responses under exam timers for instant
                  pronunciation, fluency, and grammar coaching.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-1 font-mono text-[11.5px] font-medium text-[#141413]">
                    Task 6
                  </span>
                  <span className="rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-1 font-mono text-[11.5px] font-medium text-[#575550] tabular-nums">
                    70s · 80s
                  </span>
                  <span className="rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-1 font-mono text-[11.5px] font-medium text-[#575550] tabular-nums">
                    200-pt Scale
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-1.5 border-t border-[#E4E2DC] pt-5 text-[14px] font-medium text-[#141413]">
                <span>Enter Speaking Room</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </div>
            </Link>

            {/* Card 2: Writing Q53 */}
            <Link
              href="/practice?mode=writing"
              className="group flex flex-col justify-between rounded-2xl border border-[#E4E2DC] bg-white p-6 transition-colors hover:border-[#141413]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:p-7"
            >
              <div>
                <div className="mb-5 flex h-24 items-center justify-between overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#F5F3EE] px-5">
                  <svg
                    viewBox="0 0 220 56"
                    className="h-12 w-full max-w-[220px]"
                    aria-hidden="true"
                  >
                    <line
                      x1="6"
                      y1="12"
                      x2="196"
                      y2="12"
                      stroke="#E4E2DC"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1="6"
                      y1="30"
                      x2="196"
                      y2="30"
                      stroke="#E4E2DC"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1="6"
                      y1="48"
                      x2="196"
                      y2="48"
                      stroke="#D5D2C9"
                      strokeWidth="1.25"
                    />
                    <rect x="26" y="31" width="28" height="17" rx="3" fill="#141413" opacity="0.2" />
                    <rect x="86" y="21" width="28" height="27" rx="3" fill="#141413" opacity="0.48" />
                    <rect x="146" y="8" width="28" height="40" rx="3" fill="#1D4ED8" />
                    <polyline
                      points="40,26 100,16 160,4"
                      fill="none"
                      stroke="#141413"
                      strokeWidth="1.25"
                      strokeDasharray="3 3"
                      opacity="0.45"
                    />
                  </svg>
                  <span className="shrink-0 font-mono text-[11px] font-medium text-[#8C8982] tabular-nums">
                    02
                  </span>
                </div>

                <h3 className="text-[22px] leading-snug font-semibold tracking-[-0.025em] text-[#141413]">
                  TOPIK II IBT Writing · Q53
                </h3>

                <p className="mt-2 text-[14.5px] leading-[1.6] text-[#575550]">
                  Write 200–300 character graph summaries with live counting and
                  red/green native Korean corrections.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-1 font-mono text-[11.5px] font-medium text-[#141413]">
                    Q53 Graph
                  </span>
                  <span className="rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-1 font-mono text-[11.5px] font-medium text-[#575550] tabular-nums">
                    200–300 Chars
                  </span>
                  <span className="rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-2.5 py-1 font-mono text-[11.5px] font-medium text-[#575550] tabular-nums">
                    30-pt Rubric
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-1.5 border-t border-[#E4E2DC] pt-5 text-[14px] font-medium text-[#141413]">
                <span>Enter Writing Room</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </div>
            </Link>
          </div>
          </div>
        </section>

        {/* Section 04: Early-Bird Pass Waitlist */}
        <section
          id="early-bird"
          aria-labelledby="section-early-bird"
          className="mx-auto w-full max-w-[1080px] px-5 pb-16 sm:px-8 sm:pb-24"
        >
          <div className="border-t border-[#E4E2DC] pt-14 sm:pt-20">
            <div className="mb-8 sm:mb-10">
              <p className="font-mono text-[11.5px] font-semibold tracking-[0.14em] text-[#575550] uppercase">
                04 · EARLY-BIRD ACCESS
              </p>
              <h2
                id="section-early-bird"
                className="mt-3 font-display text-[32px] leading-[1.1] font-normal tracking-[-0.025em] text-[#141413] sm:text-[42px] lg:text-[48px]"
              >
                Lock in the full 2027 exam pack.
              </h2>
              <p className="mt-3.5 max-w-[620px] text-[15px] leading-[1.65] text-[#575550] sm:text-[16px]">
                Practice the 4 free sets today, or reserve the 2027 launch pass
                for full Q54 essays and Speaking Tasks 1–6.
              </p>
            </div>

            <EarlyBirdCard
              idPrefix="landing-early-bird"
              source="landing"
              showDisclaimer={false}
            />
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="mt-auto border-t border-[#E4E2DC] bg-[#F5F3EE]">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-3 px-5 py-7 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-brand text-[16px] font-extrabold tracking-[-0.03em] text-[#141413]"
            >
              MARU.
            </Link>
            <span className="text-[12px] text-[#575550]">
              TOPIK Speaking &amp; IBT AI
            </span>
          </div>
          <p className="text-[12px] text-[#575550]">
            Independent AI practice platform · Not affiliated with NIIED
          </p>
        </div>
      </footer>
    </div>
  );
}
