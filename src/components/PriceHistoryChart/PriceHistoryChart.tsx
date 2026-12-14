import { useState } from 'react';
import type { PriceHistoryEntry } from '../../api/types.ts';
import styles from './PriceHistoryChart.module.css';

interface PriceHistoryChartProps {
  entries: PriceHistoryEntry[];
  listingPriceLabel: string;
  suggestedPriceLabel: string;
  formatUsd: (cents: number) => string;
}

export function PriceHistoryChart({
  entries,
  listingPriceLabel,
  suggestedPriceLabel,
  formatUsd,
}: PriceHistoryChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (entries.length === 0) return null;

  const width = 640;
  const height = 200;
  const padX = 52;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const allValues = entries.flatMap((e) => [e.priceCents, e.suggestedPriceCents]);
  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const minVal = Math.max(0, Math.floor((rawMin * 0.85) / 100) * 100);
  const maxVal = Math.max(minVal + 200, Math.ceil((rawMax * 1.1) / 100) * 100);
  const span = maxVal - minVal;

  const getX = (idx: number) =>
    entries.length === 1 ? padX + innerW / 2 : padX + (idx / (entries.length - 1)) * innerW;

  const getY = (val: number) => padY + innerH - ((val - minVal) / span) * innerH;

  const pricePath = entries
    .map((e, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(e.priceCents).toFixed(1)}`)
    .join(' ');

  const suggestedPath = entries
    .map(
      (e, i) =>
        `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(e.suggestedPriceCents).toFixed(1)}`,
    )
    .join(' ');

  const active = hoveredIdx !== null ? entries[hoveredIdx] : entries[entries.length - 1];

  return (
    <div className={styles.container}>
      <div className={styles.chartWrap}>
        <svg className={styles.svg} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={listingPriceLabel}>
          {[0, 0.5, 1].map((ratio) => {
            const val = Math.round(minVal + span * ratio);
            const y = getY(val);
            return (
              <g key={ratio}>
                <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#dce1ec" strokeDasharray="3 3" />
                <text x={padX - 6} y={y + 4} textAnchor="end" className={styles.axisLabel}>
                  {formatUsd(val)}
                </text>
              </g>
            );
          })}

          <path d={suggestedPath} fill="none" stroke="#0f766e" strokeWidth="2" strokeDasharray="5 4" />
          <path d={pricePath} fill="none" stroke="#4f46e5" strokeWidth="2.8" />

          {entries.map((entry, idx) => {
            const x = getX(idx);
            const y = getY(entry.priceCents);
            return (
              <g key={entry.id}>
                <circle
                  cx={x}
                  cy={y}
                  r={hoveredIdx === idx ? 6 : 4}
                  fill={entry.isManualPrice ? '#b45309' : '#4f46e5'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
                <text x={x} y={height - 4} textAnchor="middle" className={styles.axisLabel}>
                  {entry.recordedAt.slice(5, 10)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItems}>
          <span className={styles.legendItem}>
            <span className={styles.swatchListing} />
            {listingPriceLabel}
          </span>
          <span className={styles.legendItem}>
            <span className={styles.swatchSuggested} />
            {suggestedPriceLabel}
          </span>
        </div>

        {active ? (
          <span className={styles.tooltipBar}>
            {active.recordedAt.slice(0, 10)}: {formatUsd(active.priceCents)} ({suggestedPriceLabel}:{' '}
            {formatUsd(active.suggestedPriceCents)}) — {active.reason}
          </span>
        ) : null}
      </div>
    </div>
  );
}
