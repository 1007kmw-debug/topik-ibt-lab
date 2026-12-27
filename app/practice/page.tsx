import type { Metadata } from "next";
import { SimulatorClient } from "@/components/SimulatorClient";
import type { SimulatorMode } from "@/components/ExamHeader";

export const metadata: Metadata = {
  title: "MARU. — Practice Simulator",
  description:
    "Timed TOPIK Speaking Task 6 and TOPIK II IBT Q53 Writing practice with AI rubric coaching.",
};

interface PracticePageProps {
  searchParams: Promise<{ mode?: string | string[] }>;
}

export default async function PracticePage({ searchParams }: PracticePageProps) {
  const resolved = await searchParams;
  const rawMode = Array.isArray(resolved.mode) ? resolved.mode[0] : resolved.mode;
  const initialMode: SimulatorMode =
    rawMode === "writing" ? "writing" : "speaking";

  return <SimulatorClient key={initialMode} initialMode={initialMode} />;
}
