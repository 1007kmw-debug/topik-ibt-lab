const events = [
  "practice_start", "grade_complete", "lock_click", "waitlist_submit", "beta_feedback_submit",
] as const;

export const FEATURE_INTERESTS = [
  "Writing Q54 (50 pts)",
  "Speaking Tasks 1–6",
  "1:1 Level 6 Rewrite",
] as const;

// Check values as well as keys so free text cannot reach Clarity through a valid tag.
const allowed = {
  mode: ["writing", "speaking"],
  setId: ["ibt-2027-q53-ebook-20s", "q53-lunch", "q53-travel",
    "topik-speaking-t4-kiosk-expansion", "task6-remote", "task6-early-edu"],
  lang: ["en", "ja", "zh", "vi", "id"],
  source: ["writing_set_3", "speaking_set_3", "q54", "full_mock", "rewrite",
    "landing", "practice-writing-locked", "practice-speaking-locked",
    "writing-early-bird", "speaking-early-bird", "early-bird"],
  isSample: [true, false],
  votedFeature: [...FEATURE_INTERESTS, "none"],
  modeUsed: ["writing", "speaking", "both"],
  rating: [1, 2, 3, 4, 5],
};

type Tags = Partial<{ [K in keyof typeof allowed]: (typeof allowed)[K][number] }>;

declare global {
  interface Window {
    clarity?: (action: "event" | "set", key: string, value?: string) => void;
  }
}

export function trackEvent(name: typeof events[number], tags: Tags = {}) {
  try {
    if (typeof window === "undefined" || typeof window.clarity !== "function" || !events.includes(name)) return;
    window.clarity("event", name);
    for (const key of Object.keys(allowed) as (keyof Tags)[]) {
      const value = tags[key];
      if (allowed[key].some(option => option === value)) {
        window.clarity("set", key, String(value));
      }
    }
  } catch {
    // Analytics must never interrupt practice or submission.
  }
}
