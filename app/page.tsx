import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F3EE] text-[#141413]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E4E2DC] bg-[#F5F3EE]/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413]"
          >
            <span className="font-brand text-[21px] font-extrabold tracking-[-0.03em] text-[#141413] sm:text-[22px]">
              MARU.
            </span>
            <span
              aria-hidden="true"
              className="hidden h-3.5 w-px bg-[#E4E2DC] md:inline-block"
            />
            <span className="hidden text-[12px] font-medium text-[#575550] md:inline-block">
              TOPIK Speaking &amp; IBT AI
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex shrink-0 items-center gap-5 sm:gap-6"
          >
            <Link
              href="/practice?mode=speaking"
              className="hidden text-[13.5px] font-medium text-[#575550] transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413] sm:inline-block"
            >
              Speaking
            </Link>
            <Link
              href="/practice?mode=writing"
              className="hidden text-[13.5px] font-medium text-[#575550] transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413] sm:inline-block"
            >
              Writing
            </Link>
            <Link
              href="/practice"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#141413] px-4 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
            >
              <span>Start Free Practice</span>
              <span aria-hidden="true">→</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="mx-auto max-w-[920px] px-5 pt-16 pb-14 text-center sm:px-8 sm:pt-24 sm:pb-[72px] lg:pt-[104px] lg:pb-20">
          <div className="mb-7 flex flex-wrap items-center justify-center gap-2.5 text-[12.5px] font-medium text-[#575550] sm:mb-8 sm:gap-3 sm:text-[13px]">
            <span>2027 Official Format</span>
            <span aria-hidden="true" className="text-[#B8B4AC]">
              ·
            </span>
            <span className="inline-flex items-center rounded-md border border-[#E4E2DC] bg-white px-2.5 py-0.5 text-[12px] font-medium text-[#141413] sm:text-[12.5px]">
              Speaking Task 6 &amp; IBT Q53
            </span>
            <span aria-hidden="true" className="text-[#B8B4AC]">
              ·
            </span>
            <span>No Sign-up</span>
          </div>

          <h1 className="font-display text-[46px] leading-[1.03] font-normal tracking-[-0.04em] text-[#141413] sm:text-[68px] lg:text-[84px]">
            Master TOPIK Speaking &amp; IBT Writing.
          </h1>

          <p className="mx-auto mt-6 max-w-[590px] text-[15.5px] leading-[1.65] text-[#575550] sm:text-[17px]">
            Practice the real 2027 exam format in your browser and get instant
            AI rubric feedback with native Korean corrections.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-3.5">
            <Link
              href="/practice?mode=speaking"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#141413] px-7 text-[14px] font-medium text-white transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:w-auto"
            >
              <span>Start Speaking Mock</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/practice?mode=writing"
              className="inline-flex h-12 w-full items-center justify-center rounded-full border border-[#141413] bg-transparent px-7 text-[14px] font-medium text-[#141413] transition-colors hover:bg-[#141413] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:w-auto"
            >
              Start Writing Q53
            </Link>
          </div>
        </section>

        {/* 2-Column Practice Module Cards */}
        <section
          aria-label="Practice modules"
          className="mx-auto max-w-[1040px] px-5 pb-16 sm:px-8 sm:pb-24"
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {/* Card 1: Speaking Task 6 */}
            <Link
              href="/practice?mode=speaking"
              className="group flex flex-col justify-between rounded-2xl border border-[#E4E2DC] bg-white p-7 transition-colors hover:border-[#141413]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:p-9"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11.5px] font-medium text-[#8C8982] tabular-nums">
                    01
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#575550]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#1D4ED8]"
                    />
                    AI Voice
                  </span>
                </div>

                <h2 className="mt-6 text-[22px] leading-snug font-semibold tracking-[-0.025em] text-[#141413] sm:text-[24px]">
                  TOPIK Speaking · Task 6
                </h2>

                <p className="mt-2 font-mono text-[12.5px] text-[#575550] tabular-nums">
                  70s Prep · 80s Speak · 200 pts
                </p>

                <div className="my-6 h-px w-full bg-[#E4E2DC]" />

                <p className="text-[14.5px] leading-[1.65] text-[#575550]">
                  Record with your live microphone under official timing and
                  receive instant AI coaching on pronunciation, fluency, and
                  grammar.
                </p>
              </div>

              <div className="mt-8 flex items-center gap-1.5 text-[14px] font-medium text-[#141413]">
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
              className="group flex flex-col justify-between rounded-2xl border border-[#E4E2DC] bg-white p-7 transition-colors hover:border-[#141413]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:p-9"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11.5px] font-medium text-[#8C8982] tabular-nums">
                    02
                  </span>
                  <span className="text-[11.5px] font-medium text-[#575550]">
                    Data Summary
                  </span>
                </div>

                <h2 className="mt-6 text-[22px] leading-snug font-semibold tracking-[-0.025em] text-[#141413] sm:text-[24px]">
                  TOPIK II IBT Writing · Q53
                </h2>

                <p className="mt-2 font-mono text-[12.5px] text-[#575550] tabular-nums">
                  200–300 Chars · 20 min · 30 pts
                </p>

                <div className="my-6 h-px w-full bg-[#E4E2DC]" />

                <p className="text-[14.5px] leading-[1.65] text-[#575550]">
                  Summarize chart trends with a real-time 200–300 character
                  tracker and review line-by-line red/green native Korean
                  corrections.
                </p>
              </div>

              <div className="mt-8 flex items-center gap-1.5 text-[14px] font-medium text-[#141413]">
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
