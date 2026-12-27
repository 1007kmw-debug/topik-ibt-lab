"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  getKstDateString,
  getUpcomingTopikExams,
  TOPIK_TRACK_META,
} from "@/data/topikSchedule2027";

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

export function ExamCountdownBar() {
  const todayKst = useSyncExternalStore(
    subscribeToKstDate,
    getClientKstDate,
    getServerKstDate
  );

  const items = todayKst
    ? getUpcomingTopikExams(todayKst).map((exam) => ({
        type: exam.type,
        label: exam.label,
        href: exam.href,
        subtext:
          exam.session && exam.shortDate
            ? exam.type === "speaking"
              ? `${exam.session.round} · ${exam.shortDate} · Korea`
              : `${exam.session.round} · ${exam.shortDate}`
            : "2027 Complete",
        badge: exam.dDayLabel ?? "2028 TBD",
        isReady: exam.dDayLabel !== null,
      }))
    : TOPIK_TRACK_META.map((track) => ({
        type: track.type,
        label: track.label,
        href: track.href,
        subtext: track.type === "speaking" ? "2027 NIIED · Korea" : "2027 NIIED",
        badge: "D-—",
        isReady: false,
      }));

  return (
    <nav
      aria-label="2027 official TOPIK exam countdown"
      className="mt-6 w-full max-w-[860px] overflow-hidden rounded-2xl border border-white/15 bg-black/40 backdrop-blur-md sm:mt-7"
    >
      <div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
        {items.map((item) => (
          <Link
            key={item.type}
            href={item.href}
            className="group flex min-w-0 items-center justify-between gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-300 md:px-5 md:py-3"
          >
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 md:flex-col md:items-start md:gap-y-0.5">
              <span className="text-[12.5px] font-medium whitespace-nowrap text-white/90 sm:text-[13px]">
                {item.label}
              </span>
              <span className="text-[11.5px] whitespace-nowrap text-white/60 tabular-nums md:text-[12px]">
                <span className="md:hidden">({item.subtext})</span>
                <span className="hidden md:inline">{item.subtext}</span>
              </span>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold whitespace-nowrap tabular-nums sm:text-[13.5px] ${
                item.isReady ? "text-amber-300" : "text-amber-300/50"
              }`}
            >
              <span>{item.badge}</span>
              <span
                aria-hidden="true"
                className="text-amber-300/70 transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
