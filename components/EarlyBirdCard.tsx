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
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(217,167,96,0.18)_0%,rgba(217,167,96,0.06)_45%,transparent_72%)] blur-2xl"
        />

        <div className="relative z-10 grid grid-cols-1 gap-7 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10">
          {/* Left Column: Editorial Pricing & Value Hierarchy */}
          <div>
            <span className="inline-flex items-center rounded-full border border-[#D9A760]/30 bg-[#D9A760]/15 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-[0.12em] text-[#E8C58E] uppercase">
              2027 NEW YEAR EARLY-BIRD · SAVE 25%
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
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C58E] disabled:cursor-not-allowed disabled:opacity-50 ${
                            active
                              ? "border-[#E8C58E] bg-[#D9A760]/20 text-[#F5E6CC]"
                              : "border-white/15 bg-white/[0.03] text-[#D6D3CB] hover:border-white/30 hover:bg-white/[0.07] hover:text-white"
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
                      className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#F5F3EE] px-5 text-[13px] font-semibold whitespace-nowrap text-[#141413] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span>
                        {submitting ? "Reserving..." : "Reserve $29 Pass →"}
                      </span>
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
