"use client";

import React, { useSyncExternalStore } from "react";
import { CalendarClock } from "lucide-react";
import {
  getKstDateString,
  getUpcomingTopikExams,
} from "@/data/topikSchedule2027";

interface ExamGoalBannerProps {
  mode: "writing" | "speaking";
  totalScore: number;
}

function getServerKstDate(): null {
  return null;
}

function getClientKstDate(): string {
  return getKstDateString(new Date());
}

function subscribeToKstDate(onStoreChange: () => void): () => void {
  const intervalId = window.setInterval(onStoreChange, 60_000);
  const handleVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      onStoreChange();
    }
  };
  document.addEventListener("visibilitychange", handleVisibilityChange);

  return () => {
    window.clearInterval(intervalId);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}

export function ExamGoalBanner({ mode, totalScore }: ExamGoalBannerProps) {
  const todayKst = useSyncExternalStore(
    subscribeToKstDate,
    getClientKstDate,
    getServerKstDate
  );

  if (!todayKst) return null;

  const exams = getUpcomingTopikExams(todayKst);
  const targetType = mode === "writing" ? "ibt" : "speaking";
  const upcoming = exams.find((exam) => exam.type === targetType);
  const daysUntil = upcoming?.daysUntil ?? null;

  const timingLabel =
    daysUntil === 0
      ? "is today (D-Day)"
      : daysUntil !== null && daysUntil > 0
        ? `is in D-${daysUntil}`
        : "is coming up";

  const timingNode =
    daysUntil !== null && daysUntil >= 0 ? (
      <>
        {daysUntil === 0 ? "is today (" : "is in "}
        <span className="font-mono font-semibold text-[#141413] tabular-nums">
          {daysUntil === 0 ? "D-Day" : `D-${daysUntil}`}
        </span>
        {daysUntil === 0 ? ")" : ""}
      </>
    ) : (
      timingLabel
    );

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-[#E4E2DC] bg-white px-4 py-3 text-[13px] leading-[1.55] text-[#575550] sm:items-center sm:px-5 sm:text-[13.5px]">
      <CalendarClock
        aria-hidden="true"
        className="mt-0.5 h-4 w-4 shrink-0 text-[#B48A45] sm:mt-0"
        strokeWidth={2}
      />
      <p className="min-w-0">
        {mode === "writing" ? (
          totalScore >= 30 ? (
            <>
              <span className="font-semibold text-[#141413] tabular-nums">
                Full marks on Q53 (30/30)
              </span>
              {" · Next TOPIK IBT "}
              {timingNode}
              {". Practice Q54 (50 pts) & 10 full sets to lock in Level 6."}
            </>
          ) : (
            (() => {
              const gap = Math.max(1, 30 - totalScore);
              return (
                <>
                  {"You're "}
                  <span className="font-semibold text-[#141413] tabular-nums">
                    {gap} {gap === 1 ? "pt" : "pts"}
                  </span>
                  {" from full marks · Next TOPIK IBT "}
                  {timingNode}
                  {". Practice Q54 & 10 full sets to lock in Level 6."}
                </>
              );
            })()
          )
        ) : totalScore >= 160 ? (
          <>
            <span className="font-semibold text-[#141413] tabular-nums">
              Level 6 achieved ({totalScore}/200)
            </span>
            {" · Next TOPIK Speaking "}
            {timingNode}
            {". Lock in your score across Tasks 1–6 full mocks."}
          </>
        ) : (
          (() => {
            const gap = Math.max(1, 160 - totalScore);
            return (
              <>
                {"You're "}
                <span className="font-semibold text-[#141413] tabular-nums">
                  {gap} {gap === 1 ? "pt" : "pts"}
                </span>
                {" from Level 6 · Next TOPIK Speaking "}
                {timingNode}
                {". Unlock Tasks 1–6 full mocks."}
              </>
            );
          })()
        )}
      </p>
    </div>
  );
}
