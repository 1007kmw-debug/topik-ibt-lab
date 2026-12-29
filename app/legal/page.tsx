import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { ArrowLeft, Clock, Mail, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "MARU. — About, Refund Policy & Privacy",
  description:
    "About MARU, 90-day Exam Pass terms, 7-day refund policy, privacy practices, and official support contact.",
};

const TOC_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Pass & Refund", href: "#refund" },
  { label: "Privacy", href: "#privacy" },
  { label: "Contact", href: "#contact" },
] as const;

const PASS_SUMMARY_CARDS = [
  { label: "Billing Model", value: "One-Time Payment" },
  { label: "Access Period", value: "90-Day Access" },
  { label: "Guarantee", value: "7-Day Full Refund" },
] as const;

export default function LegalPage() {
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
              href="/beta"
              className="hidden text-[13.5px] font-medium text-[#575550] transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141413] sm:inline-block"
            >
              Beta Program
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

      <main className="mx-auto w-full max-w-[820px] flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#575550] transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Back to MARU</span>
        </Link>

        {/* Page Title */}
        <header className="mt-5">
          <p className="font-mono text-[11.5px] font-semibold tracking-[0.14em] text-[#805C22] uppercase">
            TRUST &amp; POLICIES
          </p>
          <h1 className="mt-2.5 font-display text-[34px] leading-[1.08] font-normal tracking-[-0.025em] text-[#141413] sm:text-[46px]">
            About, Refund Policy &amp; Privacy
          </h1>
          <p className="mt-3 text-[14.5px] leading-[1.6] text-[#575550] sm:text-[15.5px]">
            MARU · Independent TOPIK II Writing &amp; Speaking AI Practice ·
            Last updated December 2026
          </p>
        </header>

        {/* Anchor Table of Contents */}
        <nav
          aria-label="Legal page sections"
          className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-2 rounded-xl border border-[#E4E2DC] bg-white px-4 py-3 text-[13px] font-medium text-[#575550]"
        >
          {TOC_ITEMS.map((item, idx) => (
            <Fragment key={item.href}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#C8C5BC]">
                  ·
                </span>
              )}
              <a
                href={item.href}
                className="whitespace-nowrap text-[#141413] underline-offset-4 transition-colors hover:text-[#805C22] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
              >
                {item.label}
              </a>
            </Fragment>
          ))}
        </nav>

        <div className="mt-6 space-y-5 sm:mt-8 sm:space-y-6">
          {/* 1. About MARU */}
          <section
            id="about"
            aria-labelledby="about-heading"
            className="scroll-mt-24 rounded-2xl border border-[#E4E2DC] bg-white p-5 sm:p-7"
          >
            <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#8C8982] uppercase">
              01 · ABOUT
            </p>
            <h2
              id="about-heading"
              className="mt-1.5 text-[21px] font-semibold tracking-[-0.02em] text-[#141413] sm:text-[23px]"
            >
              About MARU
            </h2>
            <div className="mt-3 space-y-3 text-[14.5px] leading-[1.7] text-[#575550]">
              <p>
                MARU is built by an independent university student in Seoul for
                TOPIK II Writing and Speaking learners preparing for the 2027
                IBT and Speaking exam formats.
              </p>
              <p>
                Our simulator provides timed practice, AI-estimated rubric
                scores, native Korean phrasing suggestions, and multilingual
                feedback explanations to help self-learners improve faster
                between study sessions.
              </p>
              <p className="rounded-xl border border-[#E4E2DC] bg-[#FAF9F6] px-4 py-3 text-[13.5px] text-[#141413]">
                <strong className="font-semibold">Independent tool notice:</strong>{" "}
                MARU is an independent practice tool and is{" "}
                <strong className="font-semibold">not affiliated with</strong>,
                endorsed by, or officially connected to NIIED (National
                Institute for International Education). All scores shown on MARU
                are AI-generated practice estimates rather than official TOPIK
                results.
              </p>
            </div>
          </section>

          {/* 2. 90-Day Exam Pass & Refund Policy */}
          <section
            id="refund"
            aria-labelledby="refund-heading"
            className="scroll-mt-24 rounded-2xl border border-[#E4E2DC] bg-white p-5 sm:p-7"
          >
            <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#8C8982] uppercase">
              02 · PASS &amp; REFUND
            </p>
            <h2
              id="refund-heading"
              className="mt-1.5 text-[21px] font-semibold tracking-[-0.02em] text-[#141413] sm:text-[23px]"
            >
              90-Day Exam Pass &amp; Refund Policy
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
              {PASS_SUMMARY_CARDS.map((card) => (
                <div
                  key={card.label}
                  className="rounded-xl border border-[#D9A760]/40 bg-[#FAF4E8]/75 px-4 py-3"
                >
                  <p className="font-mono text-[10.5px] font-semibold tracking-[0.08em] text-[#805C22] uppercase">
                    {card.label}
                  </p>
                  <p className="mt-1 text-[14.5px] font-semibold text-[#141413]">
                    {card.value}
                  </p>
                </div>
              ))}
            </div>

            <ul className="mt-5 space-y-3 text-[14.5px] leading-[1.7] text-[#575550]">
              <li className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B48A45]"
                />
                <span>
                  <strong className="font-semibold text-[#141413]">
                    One-time payment:
                  </strong>{" "}
                  Every MARU Exam Pass is a single one-time purchase. There is{" "}
                  <strong className="font-semibold text-[#141413]">
                    no recurring subscription or auto-renewal
                  </strong>
                  .
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B48A45]"
                />
                <span>
                  <strong className="font-semibold text-[#141413]">
                    Pass start time:
                  </strong>{" "}
                  Your 90-day access period starts immediately upon completed
                  purchase (or coupon activation at launch).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B48A45]"
                />
                <span>
                  <strong className="font-semibold text-[#141413]">
                    Refund policy:
                  </strong>{" "}
                  You are eligible for a{" "}
                  <strong className="font-semibold text-[#141413]">
                    100% full refund within 7 days of purchase
                  </strong>{" "}
                  if{" "}
                  <strong className="font-semibold text-[#141413]">
                    2 or fewer paid gradings
                  </strong>{" "}
                  have been used. To request a refund, email{" "}
                  <a
                    href="mailto:hello.marutopik@gmail.com"
                    className="font-medium text-[#141413] underline decoration-[#D9A760] underline-offset-4 hover:text-[#805C22]"
                  >
                    hello.marutopik@gmail.com
                  </a>{" "}
                  with the email address used at checkout.
                </span>
              </li>
            </ul>
          </section>

          {/* 3. Privacy Policy */}
          <section
            id="privacy"
            aria-labelledby="privacy-heading"
            className="scroll-mt-24 rounded-2xl border border-[#E4E2DC] bg-white p-5 sm:p-7"
          >
            <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#8C8982] uppercase">
              03 · PRIVACY
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <h2
                id="privacy-heading"
                className="text-[21px] font-semibold tracking-[-0.02em] text-[#141413] sm:text-[23px]"
              >
                Privacy Policy
              </h2>
              <ShieldCheck
                aria-hidden="true"
                className="h-5 w-5 shrink-0 text-[#059669]"
                strokeWidth={2}
              />
            </div>

            <ul className="mt-4 space-y-3 text-[14.5px] leading-[1.7] text-[#575550]">
              <li className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#141413]"
                />
                <span>
                  <strong className="font-semibold text-[#141413]">
                    Voice recordings:
                  </strong>{" "}
                  Voice recordings are processed solely for instant AI grading
                  and are{" "}
                  <strong className="font-semibold text-[#141413]">
                    not stored
                  </strong>{" "}
                  on our servers.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#141413]"
                />
                <span>
                  <strong className="font-semibold text-[#141413]">
                    Email addresses:
                  </strong>{" "}
                  Email addresses collected via Early-Bird waitlist or beta
                  forms are used only for launch updates, coupon delivery, and
                  support—never sold or shared with third parties.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#141413]"
                />
                <span>
                  <strong className="font-semibold text-[#141413]">
                    Anonymous analytics:
                  </strong>{" "}
                  Anonymous traffic analytics (Cloudflare Web Analytics and
                  Microsoft Clarity with automatic input masking) are used to
                  improve site usability.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#141413]"
                />
                <span>
                  <strong className="font-semibold text-[#141413]">
                    Data deletion requests:
                  </strong>{" "}
                  If you would like us to delete your waitlist email or beta
                  submission, email{" "}
                  <a
                    href="mailto:hello.marutopik@gmail.com"
                    className="font-medium text-[#141413] underline decoration-[#D9A760] underline-offset-4 hover:text-[#805C22]"
                  >
                    hello.marutopik@gmail.com
                  </a>{" "}
                  and we will remove it promptly.
                </span>
              </li>
            </ul>
          </section>

          {/* 4. Contact */}
          <section
            id="contact"
            aria-labelledby="contact-heading"
            className="scroll-mt-24 rounded-2xl border border-[#D9A760]/35 bg-white p-5 sm:p-7"
          >
            <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#805C22] uppercase">
              04 · CONTACT
            </p>
            <h2
              id="contact-heading"
              className="mt-1.5 text-[21px] font-semibold tracking-[-0.02em] text-[#141413] sm:text-[23px]"
            >
              Contact Support
            </h2>
            <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[#575550]">
              Have a question about MARU, refund requests, launch coupons, or
              your privacy? Reach out directly by email.
            </p>

            <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#E4E2DC] bg-[#FAF9F6] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0 space-y-1">
                <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#8C8982] uppercase">
                  Official Support Email
                </p>
                <a
                  href="mailto:hello.marutopik@gmail.com"
                  className="inline-flex max-w-full items-center gap-2 text-[15px] font-semibold break-all text-[#141413] underline decoration-[#D9A760] underline-offset-4 transition-colors hover:text-[#805C22] sm:text-[16px]"
                >
                  <Mail
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#B48A45]"
                    strokeWidth={2}
                  />
                  <span>hello.marutopik@gmail.com</span>
                </a>
                <p className="flex items-center gap-1.5 pt-0.5 text-[12.5px] text-[#575550]">
                  <Clock
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-[#8C8982]"
                    strokeWidth={2}
                  />
                  <span>We typically reply within 24–48 hours.</span>
                </p>
              </div>

              <a
                href="mailto:hello.marutopik@gmail.com"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#141413] px-5 text-[13px] font-semibold whitespace-nowrap text-[#F5F3EE] transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
              >
                <span>Email Support</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter variant="default" />
    </div>
  );
}
