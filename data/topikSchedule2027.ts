export type TopikExamType = "pbt" | "ibt" | "speaking";

export interface TopikExamSession {
  readonly type: TopikExamType;
  readonly round: string;
  readonly date: string;
}

export interface TopikTrackMeta {
  readonly type: TopikExamType;
  readonly label: string;
  readonly href: "/practice?mode=writing" | "/practice?mode=speaking";
}

export interface UpcomingTopikExam {
  readonly type: TopikExamType;
  readonly label: string;
  readonly href: "/practice?mode=writing" | "/practice?mode=speaking";
  readonly session: TopikExamSession | null;
  readonly shortDate: string | null;
  readonly daysUntil: number | null;
  readonly dDayLabel: string | null;
}

export const TOPIK_TRACK_META: readonly TopikTrackMeta[] = [
  {
    type: "pbt",
    label: "Next TOPIK PBT",
    href: "/practice?mode=writing",
  },
  {
    type: "ibt",
    label: "Next TOPIK IBT",
    href: "/practice?mode=writing",
  },
  {
    type: "speaking",
    label: "Next Speaking",
    href: "/practice?mode=speaking",
  },
] as const;

/**
 * 2027 official MOE/NIIED TOPIK exam schedule (15 sessions total, KST YYYY-MM-DD).
 */
export const TOPIK_SCHEDULE_2027: readonly TopikExamSession[] = [
  // PBT (Paper-Based Test) — 6 sessions
  { type: "pbt", round: "110th", date: "2027-01-10" },
  { type: "pbt", round: "111th", date: "2027-04-11" },
  { type: "pbt", round: "112th", date: "2027-05-16" },
  { type: "pbt", round: "113th", date: "2027-07-04" },
  { type: "pbt", round: "114th", date: "2027-10-17" },
  { type: "pbt", round: "115th", date: "2027-11-14" },

  // IBT (Internet-Based Test) — 6 sessions
  { type: "ibt", round: "17th", date: "2027-02-20" },
  { type: "ibt", round: "18th", date: "2027-03-20" },
  { type: "ibt", round: "19th", date: "2027-06-12" },
  { type: "ibt", round: "20th", date: "2027-08-28" },
  { type: "ibt", round: "21st", date: "2027-10-23" },
  { type: "ibt", round: "22nd", date: "2027-11-27" },

  // Speaking Test — 3 sessions
  { type: "speaking", round: "13th", date: "2027-03-20" },
  { type: "speaking", round: "14th", date: "2027-06-12" },
  { type: "speaking", round: "15th", date: "2027-10-23" },
] as const;

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MS_PER_DAY = 86_400_000;

const KST_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function parseDateParts(dateKst: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year, month, day] = dateKst.split("-").map(Number);
  return { year, month, day };
}

export function getKstDateString(now: Date = new Date()): string {
  const parts = KST_DATE_FORMATTER.formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
}

export function diffKstDays(fromDateKst: string, toDateKst: string): number {
  const from = parseDateParts(fromDateKst);
  const to = parseDateParts(toDateKst);
  const fromMs = Date.UTC(from.year, from.month - 1, from.day);
  const toMs = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((toMs - fromMs) / MS_PER_DAY);
}

export function formatShortExamDate(dateKst: string): string {
  const { month, day } = parseDateParts(dateKst);
  const monthLabel = SHORT_MONTHS[month - 1] ?? "";
  return `${monthLabel} ${day}`;
}

export function formatDDay(daysUntil: number): string {
  return daysUntil === 0 ? "D-Day" : `D-${daysUntil}`;
}

export function getUpcomingTopikExams(
  todayKst: string = getKstDateString()
): UpcomingTopikExam[] {
  return TOPIK_TRACK_META.map((track) => {
    const nextSession =
      TOPIK_SCHEDULE_2027.find(
        (session) => session.type === track.type && session.date >= todayKst
      ) ?? null;

    if (!nextSession) {
      return {
        type: track.type,
        label: track.label,
        href: track.href,
        session: null,
        shortDate: null,
        daysUntil: null,
        dDayLabel: null,
      };
    }

    const daysUntil = diffKstDays(todayKst, nextSession.date);
    return {
      type: track.type,
      label: track.label,
      href: track.href,
      session: nextSession,
      shortDate: formatShortExamDate(nextSession.date),
      daysUntil,
      dDayLabel: formatDDay(daysUntil),
    };
  });
}
