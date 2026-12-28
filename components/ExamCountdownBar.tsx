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
      className="mt-6 w-full max-w-[860px] overflow-hidden rounded-2xl border border-white/65 bg-[#F5F3EE]/[0.76] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_38px_-14px_rgba(0,0,0,0.55)] backdrop-blur-xl backdrop-saturate-150 sm:mt-7"
    >
      <div className="grid grid-cols-1 divide-y divide-[#141413]/10 md:grid-cols-3 md:divide-x md:divide-y-0">
        {items.map((item) => (
          <Link
            key={item.type}
            href={item.href}
            className="group flex min-w-0 items-center justify-between gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-white/45 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#141413] md:px-5 md:py-3"
          >
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 md:flex-col md:items-start md:gap-y-0.5">
              <span className="text-[12.5px] font-semibold whitespace-nowrap text-[#141413] sm:text-[13px]">
                {item.label}
              </span>
              <span className="text-[11.5px] whitespace-nowrap text-[#141413]/60 tabular-nums md:text-[12px]">
                <span className="md:hidden">({item.subtext})</span>
                <span className="hidden md:inline">{item.subtext}</span>
              </span>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-white/55 px-2.5 py-1 font-mono text-[12.5px] font-semibold whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-[#141413]/[0.08] tabular-nums transition-colors group-hover:bg-white/75 sm:text-[13px] ${
                item.isReady ? "text-[#141413]" : "text-[#141413]/45"
              }`}
            >
              <span>{item.badge}</span>
              <span
                aria-hidden="true"
                className="font-sans text-[#141413]/55 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#141413]"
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
