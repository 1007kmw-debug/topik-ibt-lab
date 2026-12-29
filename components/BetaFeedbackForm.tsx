"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Mail, Star } from "lucide-react";
import { post } from "@/lib/post";
import { trackEvent } from "@/lib/analytics";

type ModeUsed = "writing" | "speaking" | "both";
type FeedbackLanguageOption = "en" | "ja" | "zh" | "vi" | "id";
type RatingValue = 1 | 2 | 3 | 4 | 5;

const MODE_OPTIONS: ReadonlyArray<{ value: ModeUsed; label: string }> = [
  { value: "writing", label: "Writing Q53" },
  { value: "speaking", label: "Speaking Task 6" },
  { value: "both", label: "Both Modes" },
];

const RATING_LABELS: Record<RatingValue, string> = {
  1: "Needs work",
  2: "Fair",
  3: "Helpful",
  4: "Very helpful",
  5: "Loved it",
};

const TARGET_LEVEL_CHIPS = [
  "TOPIK 3",
  "TOPIK 4",
  "TOPIK 5",
  "TOPIK 6",
] as const;

const LANGUAGE_OPTIONS: ReadonlyArray<{
  value: FeedbackLanguageOption;
  label: string;
}> = [
  { value: "en", label: "English (EN)" },
  { value: "ja", label: "日本語 (JA)" },
  { value: "zh", label: "中文 (ZH)" },
  { value: "vi", label: "Tiếng Việt (VI)" },
  { value: "id", label: "Bahasa Indonesia (ID)" },
];

const EMAIL_PATTERN =
  /^[^\s@.]+(?:\.[^\s@.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

function codepointLength(value: string): number {
  return Array.from(value.trim()).length;
}

interface FieldErrors {
  nameOrHandle?: string;
  email?: string;
  modeUsed?: string;
  rating?: string;
  targetLevel?: string;
  feedback?: string;
  form?: string;
}

interface SubmittedSummary {
  nameOrHandle: string;
  email: string;
  modeUsed: ModeUsed;
  rating: RatingValue;
}

export function BetaFeedbackForm() {
  const [nameOrHandle, setNameOrHandle] = useState("");
  const [email, setEmail] = useState("");
  const [modeUsed, setModeUsed] = useState<ModeUsed | null>(null);
  const [rating, setRating] = useState<RatingValue | null>(null);
  const [hoveredRating, setHoveredRating] = useState<RatingValue | null>(null);
  const [targetLevel, setTargetLevel] = useState("");
  const [feedback, setFeedback] = useState("");
  const [consentPublic, setConsentPublic] = useState(false);
  const [language, setLanguage] = useState<FeedbackLanguageOption>("en");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SubmittedSummary | null>(null);

  const feedbackLength = codepointLength(feedback);
  const handleLength = codepointLength(nameOrHandle);
  const targetLevelLength = codepointLength(targetLevel);
  const displayedRating = hoveredRating ?? rating ?? 0;

  const counterColor =
    feedbackLength === 0
      ? "text-[#8C8982]"
      : feedbackLength < 10
        ? "text-[#B45309]"
        : feedbackLength <= 600
          ? "text-[#059669]"
          : "text-[#DC2626]";

  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field] && !prev.form) return prev;
      const next = { ...prev };
      delete next[field];
      delete next.form;
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: FieldErrors = {};
    const trimmedName = nameOrHandle.trim();
    const trimmedEmail = email.trim();
    const trimmedLevel = targetLevel.trim();
    const trimmedFeedback = feedback.trim();

    if (handleLength < 1 || handleLength > 60) {
      nextErrors.nameOrHandle =
        "Please enter a nickname or handle (1–60 characters).";
    }

    if (
      !trimmedEmail ||
      trimmedEmail.length > 254 ||
      /[<>\p{Cc}\p{Cf}]/u.test(trimmedEmail) ||
      !EMAIL_PATTERN.test(trimmedEmail)
    ) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!modeUsed) {
      nextErrors.modeUsed = "Please select which practice mode you tried.";
    }

    if (!rating) {
      nextErrors.rating = "Please select a star rating from 1 to 5.";
    }

    if (targetLevelLength > 30) {
      nextErrors.targetLevel = "Target level must be 30 characters or fewer.";
    }

    if (feedbackLength < 10 || feedbackLength > 600) {
      nextErrors.feedback =
        "Please write an honest review between 10 and 600 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!modeUsed || !rating) return;

    setErrors({});
    setSubmitting(true);
    try {
      const payload: {
        nameOrHandle: string;
        email: string;
        modeUsed: ModeUsed;
        rating: RatingValue;
        feedback: string;
        consentPublic: boolean;
        language: FeedbackLanguageOption;
        targetLevel?: string;
      } = {
        nameOrHandle: trimmedName,
        email: trimmedEmail,
        modeUsed,
        rating,
        feedback: trimmedFeedback,
        consentPublic,
        language,
        ...(trimmedLevel ? { targetLevel: trimmedLevel } : {}),
      };

      await post<{ ok: boolean }>("/api/beta-feedback", payload);
      trackEvent("beta_feedback_submit", { modeUsed, rating });
      setSubmitted({
        nameOrHandle: trimmedName,
        email: trimmedEmail,
        modeUsed,
        rating,
      });
    } catch (error) {
      setErrors({
        form:
          error instanceof Error
            ? error.message
            : "Unable to submit your review right now. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const modeLabel =
      MODE_OPTIONS.find((item) => item.value === submitted.modeUsed)?.label ??
      submitted.modeUsed;

    return (
      <section
        aria-live="polite"
        className="animate-fade-in-up rounded-2xl border border-[#D9A760]/40 bg-white p-6 text-center shadow-[0_14px_40px_-24px_rgba(20,20,19,0.22)] sm:p-10"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]">
          <CheckCircle2 className="h-6 w-6" strokeWidth={2} />
        </div>

        <p className="mt-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#805C22] uppercase">
          BETA REVIEW RECEIVED
        </p>

        <h2 className="mt-2 font-display text-[30px] leading-[1.12] font-normal tracking-[-0.02em] text-[#141413] sm:text-[36px]">
          Thank you, {submitted.nameOrHandle}.
        </h2>

        <p className="mx-auto mt-3 max-w-md text-[14.5px] leading-[1.65] text-[#575550]">
          We&apos;ve recorded your{" "}
          <span className="font-semibold text-[#141413]">{modeLabel}</span>{" "}
          review (
          <span className="font-mono font-semibold text-[#141413] tabular-nums">
            {submitted.rating}/5
          </span>
          ). Selected beta testers will receive their free 2027 Exam Pass coupon
          at{" "}
          <span className="font-semibold break-all text-[#141413]">
            {submitted.email}
          </span>{" "}
          at launch.
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/practice"
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[#141413] px-6 text-[13.5px] font-semibold text-[#F5F3EE] transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:w-auto"
          >
            <span>Continue Practicing</span>
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#E4E2DC] bg-[#F5F3EE] px-6 text-[13.5px] font-medium text-[#141413] transition-colors hover:border-[#141413]/35 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] sm:w-auto"
          >
            Return Home
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-2xl border border-[#E4E2DC] bg-white p-5 shadow-[0_14px_40px_-28px_rgba(20,20,19,0.2)] sm:p-8"
    >
      <div className="border-b border-[#E4E2DC] pb-4">
        <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#575550] uppercase">
          Review &amp; Pass Application
        </p>
        <p className="mt-1 text-[13px] leading-[1.55] text-[#575550]">
          Fields marked with <span className="text-[#B45309]">*</span> are
          required. It takes about 1 minute.
        </p>
      </div>

      {/* Name or Handle + Email */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="beta-name"
              className="text-[13px] font-semibold text-[#141413]"
            >
              Nickname or handle <span className="text-[#B45309]">*</span>
            </label>
            <span className="font-mono text-[11px] text-[#8C8982] tabular-nums">
              {handleLength}/60
            </span>
          </div>
          <input
            id="beta-name"
            name="nameOrHandle"
            type="text"
            autoComplete="nickname"
            disabled={submitting}
            value={nameOrHandle}
            onChange={(event) => {
              setNameOrHandle(event.target.value);
              clearError("nameOrHandle");
            }}
            placeholder="e.g. @seoul_learner or Mina"
            aria-invalid={Boolean(errors.nameOrHandle) || undefined}
            aria-describedby={errors.nameOrHandle ? "beta-name-error" : undefined}
            className="h-11 w-full rounded-xl border border-[#E4E2DC] bg-[#FAF9F6] px-3.5 text-[14px] text-[#141413] transition-colors placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:ring-2 focus:ring-[#D9A760]/25 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />
          {errors.nameOrHandle && (
            <p
              id="beta-name-error"
              role="alert"
              className="text-[12px] font-medium text-[#DC2626]"
            >
              {errors.nameOrHandle}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="beta-email"
            className="block text-[13px] font-semibold text-[#141413]"
          >
            Email for free 2027 Pass <span className="text-[#B45309]">*</span>
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C8982]"
              strokeWidth={2}
            />
            <input
              id="beta-email"
              name="email"
              type="email"
              autoComplete="email"
              disabled={submitting}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError("email");
              }}
              placeholder="you@university.edu"
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? "beta-email-error" : "beta-email-hint"}
              className="h-11 w-full rounded-xl border border-[#E4E2DC] bg-[#FAF9F6] pr-3.5 pl-10 text-[14px] text-[#141413] transition-colors placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:ring-2 focus:ring-[#D9A760]/25 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          {errors.email ? (
            <p
              id="beta-email-error"
              role="alert"
              className="text-[12px] font-medium text-[#DC2626]"
            >
              {errors.email}
            </p>
          ) : (
            <p id="beta-email-hint" className="text-[11.5px] text-[#8C8982]">
              Never shown publicly or shared with third parties.
            </p>
          )}
        </div>
      </div>

      {/* Mode Used */}
      <fieldset className="space-y-2">
        <legend className="text-[13px] font-semibold text-[#141413]">
          Which mode did you try? <span className="text-[#B45309]">*</span>
        </legend>
        <div
          role="group"
          aria-label="Practice mode used"
          className="flex flex-wrap gap-2"
        >
          {MODE_OPTIONS.map((option) => {
            const active = modeUsed === option.value;
            return (
              <button
                key={option.value}
                type="button"
                disabled={submitting}
                aria-pressed={active}
                onClick={() => {
                  setModeUsed(option.value);
                  clearError("modeUsed");
                }}
                className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-full border px-4 text-[13px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:opacity-50 ${
                  active
                    ? "border-[#141413] bg-[#141413] text-[#F5F3EE] shadow-xs"
                    : "border-[#E4E2DC] bg-[#FAF9F6] text-[#575550] hover:border-[#B48A45] hover:bg-[#FAF4E8] hover:text-[#141413]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {errors.modeUsed && (
          <p role="alert" className="text-[12px] font-medium text-[#DC2626]">
            {errors.modeUsed}
          </p>
        )}
      </fieldset>

      {/* Rating */}
      <fieldset className="space-y-2">
        <legend className="text-[13px] font-semibold text-[#141413]">
          Overall rating <span className="text-[#B45309]">*</span>
        </legend>
        <div
          className="flex flex-wrap items-center gap-2"
          onMouseLeave={() => setHoveredRating(null)}
        >
          {([1, 2, 3, 4, 5] as const).map((star) => {
            const filled = star <= displayedRating;
            const selected = rating === star;
            return (
              <button
                key={star}
                type="button"
                disabled={submitting}
                aria-pressed={selected}
                aria-label={`Rate ${star} out of 5 stars (${RATING_LABELS[star]})`}
                onMouseEnter={() => setHoveredRating(star)}
                onFocus={() => setHoveredRating(star)}
                onBlur={() => setHoveredRating(null)}
                onClick={() => {
                  setRating(star);
                  clearError("rating");
                }}
                className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B48A45] disabled:cursor-not-allowed disabled:opacity-50 ${
                  filled
                    ? "border-[#D9A760] bg-[#FAF4E8] text-[#B48A45]"
                    : "border-[#E4E2DC] bg-[#FAF9F6] text-[#C8C5BC] hover:border-[#D9A760]/70 hover:text-[#D9A760]"
                }`}
              >
                <Star
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill={filled ? "#D9A760" : "none"}
                  strokeWidth={1.85}
                />
              </button>
            );
          })}
          {rating !== null && (
            <span className="ml-1 font-mono text-[12.5px] font-semibold text-[#805C22] tabular-nums">
              {rating}/5 · {RATING_LABELS[rating]}
            </span>
          )}
        </div>
        {errors.rating && (
          <p role="alert" className="text-[12px] font-medium text-[#DC2626]">
            {errors.rating}
          </p>
        )}
      </fieldset>

      {/* Target Level + Preferred Feedback Language */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <label
              htmlFor="beta-target-level"
              className="text-[13px] font-semibold text-[#141413]"
            >
              Target level{" "}
              <span className="font-normal text-[#8C8982]">(optional)</span>
            </label>
            <span className="font-mono text-[11px] text-[#8C8982] tabular-nums">
              {targetLevelLength}/30
            </span>
          </div>
          <input
            id="beta-target-level"
            name="targetLevel"
            type="text"
            disabled={submitting}
            value={targetLevel}
            onChange={(event) => {
              setTargetLevel(event.target.value);
              clearError("targetLevel");
            }}
            placeholder="e.g. TOPIK 4, TOPIK 6"
            aria-invalid={Boolean(errors.targetLevel) || undefined}
            aria-describedby={
              errors.targetLevel ? "beta-target-error" : undefined
            }
            className="h-11 w-full rounded-xl border border-[#E4E2DC] bg-[#FAF9F6] px-3.5 text-[14px] text-[#141413] transition-colors placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:ring-2 focus:ring-[#D9A760]/25 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />
          <div className="flex flex-wrap gap-1.5">
            {TARGET_LEVEL_CHIPS.map((level) => {
              const active = targetLevel.trim() === level;
              return (
                <button
                  key={level}
                  type="button"
                  disabled={submitting}
                  aria-pressed={active}
                  onClick={() => {
                    setTargetLevel(active ? "" : level);
                    clearError("targetLevel");
                  }}
                  className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:opacity-50 ${
                    active
                      ? "border-[#D9A760] bg-[#FAF4E8] text-[#805C22]"
                      : "border-[#E4E2DC] bg-white text-[#575550] hover:border-[#141413]/35 hover:text-[#141413]"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
          {errors.targetLevel && (
            <p
              id="beta-target-error"
              role="alert"
              className="text-[12px] font-medium text-[#DC2626]"
            >
              {errors.targetLevel}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="beta-language"
            className="block text-[13px] font-semibold text-[#141413]"
          >
            Feedback language{" "}
            <span className="font-normal text-[#8C8982]">(optional)</span>
          </label>
          <select
            id="beta-language"
            name="language"
            disabled={submitting}
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as FeedbackLanguageOption)
            }
            className="h-11 w-full cursor-pointer rounded-xl border border-[#E4E2DC] bg-[#FAF9F6] px-3.5 text-[14px] text-[#141413] transition-colors focus:border-[#141413] focus:bg-white focus:ring-2 focus:ring-[#D9A760]/25 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            {LANGUAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="text-[11.5px] text-[#8C8982]">
            Language you used to read the AI grading report.
          </p>
        </div>
      </div>

      {/* Feedback Textarea */}
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="beta-feedback"
            className="text-[13px] font-semibold text-[#141413]"
          >
            Your honest review <span className="text-[#B45309]">*</span>
          </label>
          <span className={`font-mono text-[11.5px] font-medium tabular-nums ${counterColor}`}>
            {feedbackLength} / 600
          </span>
        </div>
        <textarea
          id="beta-feedback"
          name="feedback"
          rows={5}
          disabled={submitting}
          value={feedback}
          onChange={(event) => {
            setFeedback(event.target.value);
            clearError("feedback");
          }}
          placeholder="What felt realistic, accurate, or confusing? How does MARU compare to other TOPIK prep tools or tutors?"
          aria-invalid={Boolean(errors.feedback) || undefined}
          aria-describedby={
            errors.feedback ? "beta-feedback-error" : "beta-feedback-hint"
          }
          className="w-full resize-y rounded-xl border border-[#E4E2DC] bg-[#FAF9F6] p-3.5 text-[14.5px] leading-[1.65] text-[#141413] transition-colors placeholder:text-[#8C8982] focus:border-[#141413] focus:bg-white focus:ring-2 focus:ring-[#D9A760]/25 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        />
        {errors.feedback ? (
          <p
            id="beta-feedback-error"
            role="alert"
            className="text-[12px] font-medium text-[#DC2626]"
          >
            {errors.feedback}
          </p>
        ) : (
          <p id="beta-feedback-hint" className="text-[11.5px] text-[#8C8982]">
            10–600 characters. Critical feedback helps just as much as praise.
          </p>
        )}
      </div>

      {/* Public Display Consent */}
      <label
        htmlFor="beta-consent"
        className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E4E2DC] bg-[#FAF9F6] p-3.5 transition-colors hover:border-[#D9A760]/60 sm:p-4"
      >
        <input
          id="beta-consent"
          name="consentPublic"
          type="checkbox"
          disabled={submitting}
          checked={consentPublic}
          onChange={(event) => setConsentPublic(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#141413]"
        />
        <span className="space-y-0.5">
          <span className="block text-[13px] leading-[1.5] font-medium text-[#141413]">
            I agree that MARU may display my review and handle on the website.
          </span>
          <span className="block text-[11.5px] text-[#8C8982]">
            Optional — your email is never shown publicly.
          </span>
        </span>
      </label>

      {errors.form && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] leading-[1.5] text-[#991B1B]"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]"
            strokeWidth={2}
          />
          <span>{errors.form}</span>
        </div>
      )}

      {/* Submit */}
      <div className="flex flex-col gap-3 border-t border-[#E4E2DC] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-[#575550]">
          10 spots total · Coupons sent at January 2027 launch.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141413] px-7 text-[13.5px] font-semibold whitespace-nowrap text-[#F5F3EE] transition-colors hover:bg-[#2C2C2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {submitting ? (
            <>
              <Loader2
                aria-hidden="true"
                className="animate-spin-smooth h-4 w-4 shrink-0"
                strokeWidth={2.25}
              />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <span>Submit Beta Review</span>
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
