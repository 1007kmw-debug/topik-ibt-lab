"use client";

import React from "react";
import type { ChartDataPoint } from "@/types/grade";

interface EbookUsageChartProps {
  data: ChartDataPoint[];
  unit: string;
  changeSummary: string;
}

const Y_MAX = 80;
const Y_TICKS = [0, 20, 40, 60, 80];

export function EbookUsageChart({
  data,
  unit,
  changeSummary,
}: EbookUsageChartProps) {
  const chartLeft = 48;
  const chartRight = 436;
  const chartTop = 34;
  const chartBottom = 186;
  const chartWidth = chartRight - chartLeft;
  const chartHeight = chartBottom - chartTop;

  const slotWidth = chartWidth / data.length;
  const barWidth = Math.min(72, slotWidth * 0.54);

  const getY = (val: number) => chartBottom - (val / Y_MAX) * chartHeight;

  const lastIndex = data.length - 1;
  const lastPoint = data[lastIndex];
  const lastBarCenter = chartLeft + slotWidth * lastIndex + slotWidth / 2;
  const lastBarTop = getY(lastPoint.value);

  return (
    <div className="w-full px-3 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-4">
      <svg
        viewBox="0 0 460 222"
        className="h-auto w-full select-none"
        role="img"
        aria-labelledby="ebook-chart-title ebook-chart-desc"
      >
        <title id="ebook-chart-title">
          최근 5년간 한국 20대의 전자책 이용률 변화 막대그래프
        </title>
        <desc id="ebook-chart-desc">
          2021년 28%, 2023년 44%, 2025년 63%로 최근 5년간 35%포인트 상승
        </desc>

        {/* Horizontal Gridlines & Y-Axis Labels */}
        {Y_TICKS.map((tick) => {
          const y = getY(tick);
          const isBaseline = tick === 0;
          return (
            <g key={tick}>
              <line
                x1={chartLeft}
                y1={y}
                x2={chartRight}
                y2={y}
                stroke={isBaseline ? "#CBD5E1" : "#E5E7EB"}
                strokeWidth={isBaseline ? 1.25 : 1}
                strokeDasharray={isBaseline ? undefined : "4 4"}
              />
              <text
                x={chartLeft - 10}
                y={y + 4}
                textAnchor="end"
                fill="#6B7280"
                fontSize="11"
                fontWeight="500"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {tick}
                {unit}
              </text>
            </g>
          );
        })}

        {/* Subtle upward dashed connector between bar centers (above bars) */}
        <polyline
          fill="none"
          stroke="#93C5FD"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          points={data
            .map((point, idx) => {
              const cx = chartLeft + slotWidth * idx + slotWidth / 2;
              const cy = getY(point.value) - 24;
              return `${cx},${cy}`;
            })
            .join(" ")}
          opacity="0.75"
        />

        {/* +35%p summary pill above the 2025 bar */}
        <g transform={`translate(${lastBarCenter - 36}, ${Math.max(4, lastBarTop - 52)})`}>
          <rect
            x="0"
            y="0"
            width="72"
            height="19"
            rx="9.5"
            fill="#EFF6FF"
            stroke="#BFDBFE"
            strokeWidth="1"
          />
          <text
            x="36"
            y="13"
            textAnchor="middle"
            fill="#1D4ED8"
            fontSize="10"
            fontWeight="600"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {changeSummary}
          </text>
        </g>

        {/* Bars */}
        {data.map((point, idx) => {
          const cx = chartLeft + slotWidth * idx + slotWidth / 2;
          const x = cx - barWidth / 2;
          const y = getY(point.value);
          const isLatest = idx === data.length - 1;
          const r = 6;

          // Rounded top corners only, flat baseline
          const path = [
            `M ${x} ${chartBottom}`,
            `L ${x} ${y + r}`,
            `Q ${x} ${y} ${x + r} ${y}`,
            `L ${x + barWidth - r} ${y}`,
            `Q ${x + barWidth} ${y} ${x + barWidth} ${y + r}`,
            `L ${x + barWidth} ${chartBottom}`,
            "Z",
          ].join(" ");

          return (
            <g key={point.year}>
              {/* Bar */}
              <path
                d={path}
                fill={point.barColor}
                stroke={point.strokeColor}
                strokeWidth="0.75"
              />

              {/* Value Label above bar */}
              <text
                x={cx}
                y={y - 9}
                textAnchor="middle"
                fill={isLatest ? "#1D4ED8" : "#111827"}
                fontSize={isLatest ? "15" : "13.5"}
                fontWeight="700"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {point.value}
                {unit}
              </text>

              {/* Year Label below axis */}
              <text
                x={cx}
                y={chartBottom + 22}
                textAnchor="middle"
                fill={isLatest ? "#111827" : "#4B5563"}
                fontSize="13"
                fontWeight={isLatest ? "600" : "500"}
                className="font-kr"
              >
                {point.year}
              </text>
            </g>
          );
        })}

        {/* Y-axis unit tag */}
        <text
          x={chartLeft - 10}
          y={chartTop - 16}
          textAnchor="end"
          fill="#9CA3AF"
          fontSize="10"
          fontWeight="500"
        >
          (단위: %)
        </text>
      </svg>
    </div>
  );
}
