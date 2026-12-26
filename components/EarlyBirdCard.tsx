"use client";

import React, { useState } from "react";
import { post } from "@/lib/post";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";

interface EarlyBirdCardProps {
  idPrefix?: string;
}

export function EarlyBirdCard({ idPrefix = "early-bird" }: EarlyBirdCardProps) {
  const [email, setEmail] = useState("");
  const [notifySpeaking, setNotifySpeaking] = useState(true);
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
        email: trimmed, notifySpeaking,
        sourceMode: idPrefix.startsWith("speaking-") ? "speaking" : "writing",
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
      <div className="rounded-2xl bg-[#111827] p-6 text-white sm:p-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10">
          <div className="space-y-3">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#93C5FD] uppercase">
              2027 IBT Launch Offer
            </span>

            <h3 className="text-[22px] leading-tight font-bold tracking-[-0.02em] text-white sm:text-[26px]">
              <span className="tabular-nums">$29</span> Early-Bird{" "}
              <span className="text-[16px] font-medium text-[#9CA3AF] line-through tabular-nums sm:text-[18px]">
                (Reg. $39)
              </span>{" "}
              <span className="block text-[17px] font-medium text-[#D1D5DB] sm:mt-1 sm:text-[18px]">
                — 10 full IBT sets + AI Speaking Grader
              </span>
            </h3>

            <p className="max-w-lg text-[13.5px] leading-[1.6] text-[#9CA3AF]">
              Lock in early access to realistic 2027 TOPIK IBT mock exams for
              Writing (Q51–Q54), instant bilingual rubric feedback, and priority
              access when Speaking launches.
            </p>
          </div>

          <div>
            {submittedEmail ? (
              <div className="rounded-xl border border-[#059669]/40 bg-[#059669]/15 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#34D399]"
                    strokeWidth={2}
                  />
                  <div className="space-y-1.5">
                    <p className="text-[15px] font-semibold text-white">
                      You&apos;re on the early-bird list!
                    </p>
                    <p className="text-[13px] leading-[1.55] text-[#D1FAE5]">
                      We&apos;ll send your $29 launch invite to{" "}
                      <span className="font-semibold text-white">
                        {submittedEmail}
                      </span>
                      {notifySpeaking
                        ? ", including updates for TOPIK Speaking."
                        : "."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedEmail(null)}
                      className="mt-1 inline-block cursor-pointer text-[12px] font-medium text-[#93C5FD] underline-offset-2 hover:underline"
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
                className="space-y-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:p-5"
              >
                <div>
                  <label
                    htmlFor={inputId}
                    className="mb-1.5 block text-[12px] font-medium text-[#D1D5DB]"
                  >
                    Email address
                  </label>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative flex-1">
                      <Mail
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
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
                        className="h-10 w-full rounded-lg border border-white/15 bg-[#1F2937] pr-3 pl-9 text-[13.5px] text-white placeholder:text-[#9CA3AF] focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/30 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="h-10 shrink-0 cursor-pointer rounded-lg bg-[#1D4ED8] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                    >
                      Join Waitlist
                    </button>
                  </div>
                  {emailError && (
                    <p className="mt-1.5 text-[12px] text-[#FCA5A5]">
                      {emailError}
                    </p>
                  )}
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 pt-0.5 text-[13px] text-[#D1D5DB] select-none">
                  <input
                    type="checkbox"
                    disabled={submitting}
                    checked={notifySpeaking}
                    onChange={(e) => setNotifySpeaking(e.target.checked)}
                    className="h-4 w-4 rounded border-white/25 bg-[#1F2937] accent-[#1D4ED8]"
                  />
                  <span>Notify me for TOPIK Speaking too</span>
                </label>

                <p className="flex items-center gap-1.5 text-[11.5px] text-[#9CA3AF]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  No payment required now. Unsubscribe anytime.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="pb-6 text-center text-[12px] text-[#6B7280]">
        AI-estimated score for practice only. Not affiliated with NIIED.
      </p>
    </div>
  );
}
