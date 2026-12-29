"use client";

import React, { useState } from "react";
import { post } from "@/lib/post";
import { Check, CheckCircle2, Mail, ShieldCheck } from "lucide-react";

import { FEATURE_INTERESTS, trackEvent } from "@/lib/analytics";

const PASS_HIGHLIGHTS = [
  "10 full TOPIK Speaking mock sets (Tasks 1–6)",
  "10 IBT Writing sets (Q53 Graph + Q54 Essay)",
  "1:1 Level 6 rewrite & 5-language rubric feedback",
] as const;

interface FireworkRay {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
}

interface FireworkBurst {
  id: string;
  cx: number;
  cy: number;
  coreRadius: number;
  duration: string;
  delay: string;
  trail?: { x: number; y1: number; y2: number };
  rays: FireworkRay[];
  sparks: { x: number; y: number; r: number }[];
}

// Precomputed coordinates avoid runtime trig and prevent hydration mismatches.
const FIREWORK_BURSTS: readonly FireworkBurst[] = [
  {
    id: "hero",
    cx: 345,
    cy: 58,
    coreRadius: 3.2,
    duration: "5.4s",
    delay: "0.2s",
    trail: { x: 345, y1: 128, y2: 58 },
    rays: [
      { x1: 352, y1: 58, x2: 391, y2: 58, color: "#E8C58E", width: 1.3 },
      { x1: 349, y1: 64, x2: 368, y2: 98, color: "#E8C58E", width: 1.3 },
      { x1: 342, y1: 64, x2: 322, y2: 98, color: "#E8C58E", width: 1.3 },
      { x1: 338, y1: 58, x2: 299, y2: 58, color: "#E8C58E", width: 1.3 },
      { x1: 342, y1: 52, x2: 322, y2: 18, color: "#E8C58E", width: 1.3 },
      { x1: 349, y1: 52, x2: 368, y2: 18, color: "#E8C58E", width: 1.3 },
      { x1: 350, y1: 61, x2: 373, y2: 74, color: "#FFF3D1", width: 1.0 },
      { x1: 345, y1: 64, x2: 345, y2: 90, color: "#FFF3D1", width: 1.0 },
      { x1: 340, y1: 61, x2: 317, y2: 74, color: "#FFF3D1", width: 1.0 },
      { x1: 340, y1: 55, x2: 317, y2: 42, color: "#FFF3D1", width: 1.0 },
      { x1: 345, y1: 52, x2: 345, y2: 26, color: "#FFF3D1", width: 1.0 },
      { x1: 350, y1: 55, x2: 373, y2: 42, color: "#FFF3D1", width: 1.0 },
    ],
    sparks: [
      { x: 396, y: 58, r: 1.5 },
      { x: 371, y: 102, r: 1.5 },
      { x: 320, y: 102, r: 1.5 },
      { x: 294, y: 58, r: 1.5 },
      { x: 320, y: 14, r: 1.4 },
      { x: 371, y: 14, r: 1.4 },
    ],
  },
  {
    id: "left",
    cx: 116,
    cy: 44,
    coreRadius: 2.4,
    duration: "6.0s",
    delay: "2.5s",
    rays: [
      { x1: 122, y1: 44, x2: 150, y2: 44, color: "#E6C98B", width: 1.15 },
      { x1: 118, y1: 50, x2: 127, y2: 76, color: "#E6C98B", width: 1.15 },
      { x1: 111, y1: 48, x2: 88, y2: 64, color: "#E6C98B", width: 1.15 },
      { x1: 111, y1: 40, x2: 88, y2: 24, color: "#E6C98B", width: 1.15 },
      { x1: 118, y1: 38, x2: 127, y2: 12, color: "#E6C98B", width: 1.15 },
      { x1: 120, y1: 47, x2: 134, y2: 57, color: "#D9A760", width: 0.95 },
      { x1: 114, y1: 49, x2: 109, y2: 65, color: "#D9A760", width: 0.95 },
      { x1: 111, y1: 44, x2: 94, y2: 44, color: "#D9A760", width: 0.95 },
      { x1: 114, y1: 39, x2: 109, y2: 23, color: "#D9A760", width: 0.95 },
      { x1: 120, y1: 41, x2: 134, y2: 31, color: "#D9A760", width: 0.95 },
    ],
    sparks: [
      { x: 154, y: 44, r: 1.3 },
      { x: 128, y: 80, r: 1.3 },
      { x: 85, y: 66, r: 1.3 },
      { x: 85, y: 22, r: 1.3 },
      { x: 128, y: 8, r: 1.2 },
    ],
  },
  {
    id: "bridge",
    cx: 528,
    cy: 46,
    coreRadius: 2.8,
    duration: "5.8s",
    delay: "3.7s",
    trail: { x: 528, y1: 108, y2: 46 },
    rays: [
      { x1: 534, y1: 46, x2: 566, y2: 46, color: "#E8C58E", width: 1.2 },
      { x1: 531, y1: 51, x2: 547, y2: 79, color: "#E8C58E", width: 1.2 },
      { x1: 525, y1: 51, x2: 509, y2: 79, color: "#E8C58E", width: 1.2 },
      { x1: 522, y1: 46, x2: 490, y2: 46, color: "#E8C58E", width: 1.2 },
      { x1: 525, y1: 41, x2: 509, y2: 13, color: "#E8C58E", width: 1.2 },
      { x1: 531, y1: 41, x2: 547, y2: 13, color: "#E8C58E", width: 1.2 },
      { x1: 532, y1: 49, x2: 550, y2: 59, color: "#FFF3D1", width: 0.95 },
      { x1: 528, y1: 51, x2: 528, y2: 71, color: "#FFF3D1", width: 0.95 },
      { x1: 524, y1: 49, x2: 506, y2: 59, color: "#FFF3D1", width: 0.95 },
      { x1: 524, y1: 44, x2: 506, y2: 34, color: "#FFF3D1", width: 0.95 },
      { x1: 528, y1: 41, x2: 528, y2: 21, color: "#FFF3D1", width: 0.95 },
      { x1: 532, y1: 44, x2: 550, y2: 34, color: "#FFF3D1", width: 0.95 },
    ],
    sparks: [
      { x: 571, y: 46, r: 1.4 },
      { x: 550, y: 83, r: 1.4 },
      { x: 507, y: 83, r: 1.4 },
      { x: 485, y: 46, r: 1.4 },
      { x: 507, y: 9, r: 1.3 },
      { x: 550, y: 9, r: 1.3 },
    ],
  },
  {
    id: "right",
    cx: 862,
    cy: 54,
    coreRadius: 3.0,
    duration: "6.4s",
    delay: "1.4s",
    rays: [
      { x1: 869, y1: 54, x2: 904, y2: 54, color: "#E6C98B", width: 1.25 },
      { x1: 866, y1: 60, x2: 883, y2: 90, color: "#E6C98B", width: 1.25 },
      { x1: 859, y1: 60, x2: 841, y2: 90, color: "#E6C98B", width: 1.25 },
      { x1: 855, y1: 54, x2: 820, y2: 54, color: "#E6C98B", width: 1.25 },
      { x1: 859, y1: 48, x2: 841, y2: 18, color: "#E6C98B", width: 1.25 },
      { x1: 866, y1: 48, x2: 883, y2: 18, color: "#E6C98B", width: 1.25 },
      { x1: 867, y1: 57, x2: 886, y2: 68, color: "#F5E6CC", width: 1.0 },
      { x1: 862, y1: 60, x2: 862, y2: 82, color: "#F5E6CC", width: 1.0 },
      { x1: 857, y1: 57, x2: 838, y2: 68, color: "#F5E6CC", width: 1.0 },
      { x1: 857, y1: 51, x2: 838, y2: 40, color: "#F5E6CC", width: 1.0 },
      { x1: 862, y1: 48, x2: 862, y2: 26, color: "#F5E6CC", width: 1.0 },
      { x1: 867, y1: 51, x2: 886, y2: 40, color: "#F5E6CC", width: 1.0 },
    ],
    sparks: [
      { x: 909, y: 54, r: 1.5 },
      { x: 886, y: 95, r: 1.5 },
      { x: 839, y: 95, r: 1.5 },
      { x: 815, y: 54, r: 1.5 },
      { x: 839, y: 13, r: 1.4 },
      { x: 886, y: 13, r: 1.4 },
    ],
  },
];

const SKY_STARLIGHTS = [
  { d: "M48 24L49.4 28.6L54 30L49.4 31.4L48 36L46.6 31.4L42 30L46.6 28.6L48 24Z", delayed: false },
  { d: "M212 18L213.8 23.2L219 25L213.8 26.8L212 32L210.2 26.8L205 25L210.2 23.2L212 18Z", delayed: true },
  { d: "M438 66L439.5 70.5L444 72L439.5 73.5L438 78L436.5 73.5L432 72L436.5 70.5L438 66Z", delayed: false },
  { d: "M642 22L643.8 27.2L649 29L643.8 30.8L642 36L640.2 30.8L635 29L640.2 27.2L642 22Z", delayed: true },
  { d: "M742 54L743.4 58.6L748 60L743.4 61.4L742 66L740.6 61.4L736 60L740.6 58.6L742 54Z", delayed: false },
  { d: "M944 26L945.6 30.4L950 32L945.6 33.6L944 38L942.4 33.6L938 32L942.4 30.4L944 26Z", delayed: true },
  { d: "M264 78L265.2 81.8L269 83L265.2 84.2L264 88L262.8 84.2L259 83L262.8 81.8L264 78Z", delayed: true },
] as const;

const SKY_DUST = [
  { x: 38, y: 74, r: 1.1, delayed: true },
  { x: 168, y: 68, r: 1.2, delayed: false },
  { x: 256, y: 36, r: 1.1, delayed: false },
  { x: 408, y: 26, r: 1.3, delayed: true },
  { x: 472, y: 84, r: 1.0, delayed: false },
  { x: 598, y: 72, r: 1.2, delayed: true },
  { x: 696, y: 32, r: 1.1, delayed: false },
  { x: 786, y: 82, r: 1.3, delayed: true },
  { x: 922, y: 88, r: 1.1, delayed: false },
  { x: 955, y: 62, r: 1.0, delayed: true },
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
      trackEvent("waitlist_submit", {
        source: source ?? idPrefix,
        votedFeature: selectedInterest ?? "none",
      });
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputId = `${idPrefix}-email`;

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#1B1A18] via-[#141413] to-[#211C16] px-6 pt-12 pb-6 text-[#F5F3EE] shadow-[0_20px_50px_-24px_rgba(20,20,19,0.55)] sm:px-8 sm:pt-14 sm:pb-8 lg:p-8">
        {/* Dual Warm Horizon Sky Glows */}
        <div
          aria-hidden="true"
          className="animate-eb-glow pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(217,167,96,0.18)_0%,rgba(217,167,96,0.06)_45%,transparent_72%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="animate-eb-glow pointer-events-none absolute -top-24 left-[12%] h-56 w-80 rounded-full bg-[radial-gradient(circle,rgba(232,197,142,0.12)_0%,rgba(217,167,96,0.04)_48%,transparent_74%)] blur-2xl"
        />

        {/* Full-Width Top-Canopy New Year 2027 Bursting Fireworks & Starlight */}
        <svg
          viewBox="0 0 1000 220"
          preserveAspectRatio="xMidYMin slice"
          fill="none"
          aria-hidden="true"
          className="eb-sky-mask pointer-events-none absolute inset-x-0 top-0 h-44 w-full select-none sm:h-48 lg:h-52"
        >
          {/* Ambient Starlight & Golden Dust */}
          <g className="text-[#E6C98B] opacity-[0.34]">
            {SKY_STARLIGHTS.map((star, idx) => (
              <path
                key={idx}
                d={star.d}
                fill="currentColor"
                className={star.delayed ? "animate-eb-star-delayed" : "animate-eb-star"}
              />
            ))}
            {SKY_DUST.map((dot, idx) => (
              <circle
                key={idx}
                cx={dot.x}
                cy={dot.y}
                r={dot.r}
                fill="currentColor"
                className={dot.delayed ? "animate-eb-star-delayed" : "animate-eb-star"}
              />
            ))}
          </g>

          {/* Staggered Bursting Champagne-Gold Fireworks */}
          <g className="opacity-[0.72]">
            {FIREWORK_BURSTS.map((burst) => {
              const timing = {
                "--eb-fw-dur": burst.duration,
                "--eb-fw-delay": burst.delay,
              } as React.CSSProperties;
              return (
                <g key={burst.id}>
                  {burst.trail && (
                    <line
                      x1={burst.trail.x}
                      y1={burst.trail.y1}
                      x2={burst.trail.x}
                      y2={burst.trail.y2}
                      pathLength={100}
                      stroke="#E8C58E"
                      strokeWidth="1.1"
                      strokeLinecap="round"
                      className="animate-eb-fw-trail"
                      style={timing}
                    />
                  )}
                  <circle
                    cx={burst.cx}
                    cy={burst.cy}
                    r={burst.coreRadius}
                    fill="#FFF3D1"
                    className="animate-eb-fw-core"
                    style={timing}
                  />
                  {burst.rays.map((ray, idx) => (
                    <line
                      key={idx}
                      x1={ray.x1}
                      y1={ray.y1}
                      x2={ray.x2}
                      y2={ray.y2}
                      pathLength={100}
                      stroke={ray.color}
                      strokeWidth={ray.width}
                      strokeLinecap="round"
                      className="animate-eb-fw-ray"
                      style={timing}
                    />
                  ))}
                  <g className="animate-eb-fw-sparks" style={timing}>
                    {burst.sparks.map((spark, idx) => (
                      <circle
                        key={idx}
                        cx={spark.x}
                        cy={spark.y}
                        r={spark.r}
                        fill="#FFF3D1"
                      />
                    ))}
                  </g>
                </g>
              );
            })}
          </g>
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
