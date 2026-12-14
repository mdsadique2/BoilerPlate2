import { useState } from 'react';
import type { ForecastPoint } from '../../api/types.ts';
import styles from './ForecastChart.module.css';

interface ForecastChartProps {
  points: ForecastPoint[];
  revenueLabel: string;
  viewsLabel: string;
  dayPrefix: string;
  purchasesSuffix: string;
  formatUsd: (cents: number) => string;
}

export function ForecastChart({
  points,
  revenueLabel,
  viewsLabel,
  dayPrefix,
  purchasesSuffix,
  formatUsd,
}: ForecastChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (points.length === 0) return null;

  const width = 640;
  const height = 210;
  const padX = 44;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const maxRev = Math.max(100, ...points.map((p) => p.cumulativeRevenueCents));
  const maxViews = Math.max(10, ...points.map((p) => p.projectedViews));

  const getX = (idx: number) =>
    points.length === 1 ? padX + innerW / 2 : padX + (idx / (points.length - 1)) * innerW;

  const revPath = points
    .map((p, idx) => {
      const x = getX(idx);
      const y = padY + innerH - (p.cumulativeRevenueCents / maxRev) * innerH;
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPath = `${revPath} L ${getX(points.length - 1).toFixed(1)} ${(padY + innerH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padY + innerH).toFixed(1)} Z`;

  const viewsPath = points
    .map((p, idx) => {
      const x = getX(idx);
      const y = padY + innerH - (p.projectedViews / maxViews) * (innerH * 0.85);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : points[points.length - 1];

  return (
    <div className={styles.container}>
      <div className={styles.chartWrap}>
        <svg className={styles.svg} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={revenueLabel}>
          <defs>
            <linearGradient id="forecastArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(79, 70, 229, 0.28)" />
              <stop offset="100%" stopColor="rgba(79, 70, 229, 0.02)" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((ratio) => {
            const y = padY + innerH - ratio * innerH;
            return (
              <g key={ratio}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="#dce1ec"
                  strokeDasharray="3 3"
                />
                <text x={padX - 6} y={y + 4} textAnchor="end" className={styles.axisLabel}>
                  {formatUsd(Math.round(maxRev * ratio))}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#forecastArea)" />
          <path d={revPath} fill="none" stroke="#4f46e5" strokeWidth="2.5" />
          <path d={viewsPath} fill="none" stroke="#0f766e" strokeWidth="1.8" strokeDasharray="4 3" />

          {points.map((p, idx) => {
            const x = getX(idx);
            const y = padY + innerH - (p.cumulativeRevenueCents / maxRev) * innerH;
            return (
              <g key={p.day}>
                <circle
                  cx={x}
                  cy={y}
                  r={hoveredIndex === idx ? 5 : 2.5}
                  fill={hoveredIndex === idx ? '#4f46e5' : '#6366f1'}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              </g>
            );
          })}

          <text x={padX} y={height - 2} textAnchor="start" className={styles.axisLabel}>
            {dayPrefix} 1
          </text>
          <text x={width - padX} y={height - 2} textAnchor="end" className={styles.axisLabel}>
            {dayPrefix} {points.length}
          </text>
        </svg>
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItems}>
          <span className={styles.legendItem}>
            <span className={styles.swatchRevenue} />
            {revenueLabel}
          </span>
          <span className={styles.legendItem}>
            <span className={styles.swatchViews} />
            {viewsLabel}
          </span>
        </div>

        {activePoint ? (
          <span className={styles.tooltipBar}>
            {dayPrefix} {activePoint.day} ({activePoint.dateLabel}): {formatUsd(activePoint.cumulativeRevenueCents)} ·{' '}
            {activePoint.projectedViews} {viewsLabel} · {activePoint.projectedPurchases} {purchasesSuffix}
          </span>
        ) : null}
      </div>
    </div>
  );
}
