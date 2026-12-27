"use client";

import React from "react";
import type { ChartDataPoint } from "@/types/grade";

type FlexibleChartDataPoint = ChartDataPoint & { category?: string };

interface EbookUsageChartProps {
  data: FlexibleChartDataPoint[];
  unit: string;
  changeSummary: string;
  titleKo?: string;
}

const Y_MAX = 80;
const Y_TICKS = [0, 20, 40, 60, 80];

function buildRoundedTopBarPath(
  x: number,
  y: number,
  width: number,
  baseline: number,
  radius = 6
) {
  const r = Math.min(radius, width / 2, Math.max(0, baseline - y));
  return [
    `M ${x} ${baseline}`,
    `L ${x} ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    `L ${x + width - r} ${y}`,
    `Q ${x + width} ${y} ${x + width} ${y + r}`,
    `L ${x + width} ${baseline}`,
    "Z",
  ].join(" ");
}

function splitCategoryLabel(category: string): string[] {
  if (category.length > 9 && category.includes(" ")) {
    const firstSpace = category.indexOf(" ");
    return [category.slice(0, firstSpace), category.slice(firstSpace + 1)];
  }
  return [category];
}

export function EbookUsageChart({
  data,
  unit,
  changeSummary,
  titleKo,
}: EbookUsageChartProps) {
  const isComparison = data.some((point) => Boolean(point.category));

  if (isComparison) {
    const groupMap = new Map<string, FlexibleChartDataPoint[]>();
    for (const point of data) {
      const key = point.category ?? point.year;
      const bucket = groupMap.get(key);
      if (bucket) {
        bucket.push(point);
      } else {
        groupMap.set(key, [point]);
      }
    }
    const groups = Array.from(groupMap.entries()).map(([category, points]) => ({
      category,
      before: points[0],
      after: points[1] ?? points[0],
    }));

    const firstGroup = groups[0];
    const beforeYear = firstGroup?.before.year ?? "";
    const afterYear = firstGroup?.after.year ?? "";
    const beforeColor = firstGroup?.before.barColor ?? "#BFDBFE";
    const beforeStroke = firstGroup?.before.strokeColor ?? "#93C5FD";
    const afterColor = firstGroup?.after.barColor ?? "#1D4ED8";
    const afterStroke = firstGroup?.after.strokeColor ?? "#1E40AF";

    const chartLeft = 44;
    const chartRight = 440;
    const chartTop = 28;
    const chartBottom = 178;
    const chartWidth = chartRight - chartLeft;
    const chartHeight = chartBottom - chartTop;
    const groupWidth = chartWidth / Math.max(1, groups.length);
    const barWidth = 34;
    const barGap = 8;
    const getY = (val: number) => chartBottom - (val / Y_MAX) * chartHeight;

    const descText = groups
      .map(
        (g) =>
          `${g.category} ${g.before.year} ${g.before.value}${unit} → ${g.after.year} ${g.after.value}${unit}`
      )
      .join(", ");

    return (
      <div className="w-full px-3 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-3 text-[11.5px] font-medium text-[#575550]">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-[3px] border"
                style={{
                  backgroundColor: beforeColor,
                  borderColor: beforeStroke,
                }}
              />
              <span className="font-kr tabular-nums">{beforeYear}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-[3px] border"
                style={{
                  backgroundColor: afterColor,
                  borderColor: afterStroke,
                }}
              />
              <span className="font-kr font-semibold text-[#141413] tabular-nums">
                {afterYear}
              </span>
            </span>
          </div>

          <span className="inline-flex items-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1D4ED8] tabular-nums">
            {changeSummary}
          </span>
        </div>

        <svg
          viewBox="0 0 460 236"
          className="h-auto w-full select-none"
          role="img"
          aria-labelledby="comparison-chart-title comparison-chart-desc"
        >
          <title id="comparison-chart-title">
            {titleKo ?? "연도별 항목 비교 막대그래프"}
          </title>
          <desc id="comparison-chart-desc">{descText}</desc>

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
                  stroke={isBaseline ? "#D5D2C9" : "#E4E2DC"}
                  strokeWidth={isBaseline ? 1.25 : 1}
                  strokeDasharray={isBaseline ? undefined : "4 4"}
                />
                <text
                  x={chartLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#575550"
                  fontSize="10.5"
                  fontWeight="500"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {tick}
                  {unit}
                </text>
              </g>
            );
          })}

          {/* Y-axis unit tag */}
          <text
            x={chartLeft - 8}
            y={chartTop - 13}
            textAnchor="end"
            fill="#8C8982"
            fontSize="9.5"
            fontWeight="500"
          >
            (단위: {unit})
          </text>

          {/* Grouped Bars */}
          {groups.map((group, idx) => {
            const centerX = chartLeft + groupWidth * idx + groupWidth / 2;
            const beforeX = centerX - barWidth - barGap / 2;
            const afterX = centerX + barGap / 2;
            const beforeY = getY(group.before.value);
            const afterY = getY(group.after.value);
            const delta = group.after.value - group.before.value;
            const deltaLabel = `${delta > 0 ? "+" : ""}${delta}${unit}p`;
            const deltaColor =
              delta > 0 ? "#059669" : delta < 0 ? "#DC2626" : "#575550";
            const labelLines = splitCategoryLabel(group.category);

            return (
              <g key={group.category}>
                {/* Before bar */}
                <path
                  d={buildRoundedTopBarPath(
                    beforeX,
                    beforeY,
                    barWidth,
                    chartBottom,
                    5
                  )}
                  fill={group.before.barColor}
                  stroke={group.before.strokeColor}
                  strokeWidth="0.75"
                />
                <text
                  x={beforeX + barWidth / 2}
                  y={beforeY - 7}
                  textAnchor="middle"
                  fill="#575550"
                  fontSize="11.5"
                  fontWeight="600"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {group.before.value}
                  {unit}
                </text>

                {/* After bar */}
                <path
                  d={buildRoundedTopBarPath(
                    afterX,
                    afterY,
                    barWidth,
                    chartBottom,
                    5
                  )}
                  fill={group.after.barColor}
                  stroke={group.after.strokeColor}
                  strokeWidth="0.75"
                />
                <text
                  x={afterX + barWidth / 2}
                  y={afterY - 7}
                  textAnchor="middle"
                  fill="#1D4ED8"
                  fontSize="12"
                  fontWeight="700"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {group.after.value}
                  {unit}
                </text>

                {/* Category label (wraps cleanly into 2 lines when long) */}
                <text
                  x={centerX}
                  y={chartBottom + 18}
                  textAnchor="middle"
                  fill="#141413"
                  fontSize="11.5"
                  fontWeight="600"
                  className="font-kr"
                >
                  {labelLines.map((line, lineIdx) => (
                    <tspan
                      key={lineIdx}
                      x={centerX}
                      dy={lineIdx === 0 ? 0 : 14}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>

                {/* Per-category delta */}
                <text
                  x={centerX}
                  y={chartBottom + (labelLines.length > 1 ? 47 : 34)}
                  textAnchor="middle"
                  fill={deltaColor}
                  fontSize="10.5"
                  fontWeight="700"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {deltaLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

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
  const trendDesc = data
    .map((point) => `${point.year} ${point.value}${unit}`)
    .join(", ");

  return (
    <div className="w-full px-3 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-4">
      <svg
        viewBox="0 0 460 222"
        className="h-auto w-full select-none"
        role="img"
        aria-labelledby="ebook-chart-title ebook-chart-desc"
      >
        <title id="ebook-chart-title">
          {titleKo ?? "최근 5년간 한국 20대의 전자책 이용률 변화 막대그래프"}
        </title>
        <desc id="ebook-chart-desc">
          {`${trendDesc} (${changeSummary})`}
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
                stroke={isBaseline ? "#D5D2C9" : "#E4E2DC"}
                strokeWidth={isBaseline ? 1.25 : 1}
                strokeDasharray={isBaseline ? undefined : "4 4"}
              />
              <text
                x={chartLeft - 10}
                y={y + 4}
                textAnchor="end"
                fill="#575550"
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

        {/* Summary pill above the latest bar */}
        <g
          transform={`translate(${lastBarCenter - 36}, ${Math.max(4, lastBarTop - 52)})`}
        >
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

          return (
            <g key={point.year}>
              {/* Bar */}
              <path
                d={buildRoundedTopBarPath(x, y, barWidth, chartBottom, 6)}
                fill={point.barColor}
                stroke={point.strokeColor}
                strokeWidth="0.75"
              />

              {/* Value Label above bar */}
              <text
                x={cx}
                y={y - 9}
                textAnchor="middle"
                fill={isLatest ? "#1D4ED8" : "#141413"}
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
                fill={isLatest ? "#141413" : "#575550"}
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
          fill="#8C8982"
          fontSize="10"
          fontWeight="500"
        >
          (단위: {unit})
        </text>
      </svg>
    </div>
  );
}
