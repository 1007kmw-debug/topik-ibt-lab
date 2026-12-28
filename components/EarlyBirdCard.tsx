"use client";

import React, { useState } from "react";
import { post } from "@/lib/post";
import { Check, CheckCircle2, Mail, ShieldCheck } from "lucide-react";

const FEATURE_INTERESTS = [
  "Writing Q54 (50 pts)",
  "Speaking Tasks 1–6",
  "1:1 Level 6 Rewrite",
] as const;

const PASS_HIGHLIGHTS = [
  "10 full TOPIK Speaking mock sets (Tasks 1–6)",
  "10 IBT Writing sets (Q53 Graph + Q54 Essay)",
  "1:1 Level 6 rewrite & 5-language rubric feedback",
] as const;

interface EarlyBirdCardProps {
  idPrefix?: string;
  source?: string;
  showDisclaimer?: boolean;
}

export function EarlyBirdCard({
  idPrefix = "early-bird",
  source,
  showDisclaimer = true,
}: EarlyBirdCardProps) {
  const [email, setEmail] = useState("");
  const [selectedInterest, setSelectedInterest] = useState<string | null>(null);
  const [emailError, setEmailError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const handleEarlyBirdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const trimmed = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!isValid) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");
    setSubmitting(true);
    try {
      await post("/api/waitlist", {
        email: trimmed,
        notifySpeaking: true,
        sourceMode: idPrefix.startsWith("speaking-") ? "speaking" : "writing",
        ...(source ? { source } : {}),
        ...(selectedInterest ? { interest: selectedInterest } : {}),
      });
      setSubmittedEmail(trimmed);
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputId = `${idPrefix}-email`;

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1B1A18] via-[#141413] to-[#211C16] p-6 text-[#F5F3EE] shadow-[0_20px_50px_-24px_rgba(20,20,19,0.55)] sm:p-8">
        {/* Subtle Warm Amber Radial Glow */}
        <div
          aria-hidden="true"
          className="animate-eb-glow pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(217,167,96,0.18)_0%,rgba(217,167,96,0.06)_45%,transparent_72%)] blur-2xl"
        />

        {/* Minimal New Year Firework Starburst & Starlight Watermark */}
        <svg
          viewBox="0 0 320 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -right-2 h-48 w-64 text-[#E6C98B] opacity-[0.13] select-none sm:h-56 sm:w-80"
        >
          {/* Primary 8-ray firework starburst */}
          <g className="animate-eb-star" stroke="currentColor" strokeLinecap="round">
            <line x1="228" y1="26" x2="228" y2="54" strokeWidth="1.1" />
            <line x1="228" y1="90" x2="228" y2="118" strokeWidth="1.1" />
            <line x1="182" y1="72" x2="210" y2="72" strokeWidth="1.1" />
            <line x1="246" y1="72" x2="274" y2="72" strokeWidth="1.1" />
            <line x1="201" y1="45" x2="216" y2="60" strokeWidth="1" />
            <line x1="240" y1="84" x2="255" y2="99" strokeWidth="1" />
            <line x1="255" y1="45" x2="240" y2="60" strokeWidth="1" />
            <line x1="216" y1="84" x2="201" y2="99" strokeWidth="1" />
            <circle cx="228" cy="72" r="14" strokeWidth="0.9" strokeDasharray="2 4" />
            <circle cx="228" cy="21" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="228" cy="123" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="177" cy="72" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="279" cy="72" r="1.3" fill="currentColor" stroke="none" />
          </g>

          {/* Secondary smaller 8-ray starburst */}
          <g className="animate-eb-star-delayed" stroke="currentColor" strokeLinecap="round">
            <line x1="134" y1="20" x2="134" y2="36" strokeWidth="1" />
            <line x1="134" y1="56" x2="134" y2="72" strokeWidth="1" />
            <line x1="108" y1="46" x2="124" y2="46" strokeWidth="1" />
            <line x1="144" y1="46" x2="160" y2="46" strokeWidth="1" />
            <line x1="118" y1="30" x2="127" y2="39" strokeWidth="0.9" />
            <line x1="141" y1="53" x2="150" y2="62" strokeWidth="0.9" />
            <line x1="150" y1="30" x2="141" y2="39" strokeWidth="0.9" />
            <line x1="127" y1="53" x2="118" y2="62" strokeWidth="0.9" />
          </g>

          {/* Small 4-point starlight sparkles */}
          <path
            className="animate-eb-star"
            d="M276 125L278.1 131.9L285 134L278.1 136.1L276 143L273.9 136.1L267 134L273.9 131.9L276 125Z"
            fill="currentColor"
          />
          <path
            className="animate-eb-star-delayed"
            d="M174 105L175.6 110.4L181 112L175.6 113.6L174 119L172.4 113.6L167 112L172.4 110.4L174 105Z"
            fill="currentColor"
          />
          <path
            className="animate-eb-star"
            d="M84 66L85.4 70.6L90 72L85.4 73.4L84 78L82.6 73.4L78 72L82.6 70.6L84 66Z"
            fill="currentColor"
          />

          {/* Subtle pinpoint dust */}
          <circle className="animate-eb-star-delayed" cx="294" cy="48" r="1.4" fill="currentColor" />
          <circle className="animate-eb-star" cx="192" cy="146" r="1.2" fill="currentColor" />
          <circle className="animate-eb-star-delayed" cx="118" cy="100" r="1.1" fill="currentColor" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 gap-7 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10">
          {/* Left Column: Editorial Pricing & Value Hierarchy */}
          <div>
            <span className="relative inline-flex max-w-full items-center gap-1.5 overflow-hidden rounded-full border border-[#D9A760]/30 bg-[#D9A760]/15 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-[0.12em] text-[#E8C58E] uppercase">
              <span
                aria-hidden="true"
                className="animate-eb-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(230,201,139,0.28),transparent)]"
              />
              <svg
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="animate-eb-twinkle relative z-10 h-3 w-3 shrink-0 text-[#E6C98B]"
                fill="currentColor"
              >
                <path d="M8 1.25L9.45 6.55L14.75 8L9.45 9.45L8 14.75L6.55 9.45L1.25 8L6.55 6.55L8 1.25Z" />
              </svg>
              <span className="relative z-10">
                2027 NEW YEAR EARLY-BIRD · SAVE 25%
              </span>
            </span>

            {/* Separated Price Block */}
            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <span className="font-display text-4xl leading-none font-normal tracking-[-0.02em] text-[#F5F3EE] tabular-nums sm:text-5xl">
                $29
              </span>
              <span className="text-[16px] font-medium text-white/45 line-through tabular-nums sm:text-[18px]">
                Reg. $39
              </span>
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-[#E4E2DC]">
                One-Time Pass · No Subscription
              </span>
            </div>

            {/* Title */}
            <h3 className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 sm:gap-x-3">
              <span className="font-brand text-[20px] leading-none font-extrabold tracking-[-0.03em] text-[#F5F3EE] sm:text-[22px]">
                MARU.
              </span>
              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-white/25"
              />
              <span className="text-[16px] font-medium tracking-[-0.015em] text-white/85 sm:text-[18px]">
                Early-Bird Exam Pass
              </span>
            </h3>

            {/* 3-Line Scannable Checklist */}
            <ul className="mt-4 space-y-2 text-[13.5px] leading-[1.55] text-[#D6D3CB]">
              {PASS_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#E8C58E]"
                    strokeWidth={2.5}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <p className="mt-4 text-[12px] leading-[1.5] text-white/55">
              Launching January 2027 · No payment today — reserve your $29 rate.
            </p>
          </div>

          {/* Right Column: Translucent Glass Form Card + Feature Interest Chips */}
          <div>
            {submittedEmail ? (
              <div className="rounded-2xl border border-[#059669]/40 bg-[#059669]/15 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#34D399]"
                    strokeWidth={2}
                  />
                  <div className="space-y-1.5">
                    <p className="text-[15px] font-semibold text-[#F5F3EE]">
                      You&apos;re on the early-bird list!
                    </p>
                    <p className="text-[13px] leading-[1.55] text-[#D1FAE5]">
                      We&apos;ll send your $29 launch invite to{" "}
                      <span className="font-semibold text-white">
                        {submittedEmail}
                      </span>
                      {selectedInterest
                        ? ` — noted your top pick: ${selectedInterest}.`
                        : "."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedEmail(null)}
                      className="mt-1 inline-block cursor-pointer text-[12px] font-medium text-[#E4E2DC] underline-offset-2 hover:underline"
                    >
                      Use a different email
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleEarlyBirdSubmit}
                noValidate
                className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                {/* 1-Click Paid Feature Interest Voting Chips */}
                <div className="space-y-2">
                  <p className="text-[12px] font-medium text-[#E4E2DC]">
                    Which paid feature do you need most?{" "}
                    <span className="text-white/45">(optional)</span>
                  </p>
                  <div
                    role="group"
                    aria-label="Preferred paid feature"
                    className="flex flex-wrap gap-2"
                  >
                    {FEATURE_INTERESTS.map((feature) => {
                      const active = selectedInterest === feature;
                      return (
                        <button
                          key={feature}
                          type="button"
                          disabled={submitting}
                          aria-pressed={active}
                          onClick={() =>
                            setSelectedInterest((prev) =>
                              prev === feature ? null : feature
                            )
                          }
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-[12px] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C58E] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100 ${
                            active
                              ? "border-[#E8C58E] bg-[#D9A760]/20 text-[#F5E6CC]"
                              : "border-white/15 bg-white/[0.03] text-[#D6D3CB] hover:border-[#E6C98B]/55 hover:bg-[#D9A760]/[0.08] hover:text-white"
                          }`}
                        >
                          {feature}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tutor Cost Comparison */}
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-white/10 pt-3.5 text-[11.5px] leading-[1.5] text-[#A8A49C] sm:text-[12px]">
                  <span className="inline-flex flex-wrap items-baseline gap-x-1">
                    <span>1:1 TOPIK tutor (1 hr):</span>
                    <span className="font-mono whitespace-nowrap text-[#D6D3CB] tabular-nums">
                      $35–$50
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden text-white/25 sm:inline lg:hidden"
                  >
                    ·
                  </span>
                  <span className="inline-flex flex-wrap items-baseline gap-x-1 text-[#E4E2DC]">
                    <span className="whitespace-nowrap">
                      <span className="font-brand font-bold tracking-[-0.02em] text-[#E8C58E]">
                        MARU.
                      </span>{" "}
                      Early-Bird Pass:
                    </span>
                    <span className="whitespace-nowrap">
                      <span className="font-mono font-semibold text-[#F5F3EE] tabular-nums">
                        $29
                      </span>{" "}
                      one-time (90 days)
                    </span>
                  </span>
                </div>

                {/* Email Input + Ivory CTA */}
                <div>
                  <label
                    htmlFor={inputId}
                    className="mb-1.5 block text-[12px] font-medium text-[#D6D3CB]"
                  >
                    Email address
                  </label>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative flex-1">
                      <Mail
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A8A49C]"
                        strokeWidth={2}
                      />
                      <input
                        id={inputId}
                        type="email"
                        disabled={submitting}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (emailError) setEmailError("");
                        }}
                        placeholder="you@university.edu"
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#1F1F1D] pr-3 pl-9 text-[13.5px] text-white placeholder:text-[#8C8982] focus:border-[#E8C58E]/70 focus:ring-2 focus:ring-[#D9A760]/20 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="group inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#F5F3EE] px-5 text-[13px] font-semibold whitespace-nowrap text-[#141413] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                    >
                      <span>{submitting ? "Reserving..." : "Reserve $29 Pass"}</span>
                      {!submitting && (
                        <span
                          aria-hidden="true"
                          className="inline-block transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                        >
                          →
                        </span>
                      )}
                    </button>
                  </div>
                  {emailError && (
                    <p role="alert" className="mt-1.5 text-[12px] text-[#FCA5A5]">
                      {emailError}
                    </p>
                  )}
                </div>

                <p className="flex items-center gap-1.5 text-[11.5px] text-white/55">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  No payment required now. Unsubscribe anytime.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      {showDisclaimer && (
        <p className="pb-6 text-center text-[12px] text-[#575550]">
          AI-estimated score for practice only. Not affiliated with NIIED.
        </p>
      )}
    </div>
  );
}
