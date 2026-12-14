import type { ContentType } from '../../api/types.ts';
import styles from './PlaceholderMediaSvg.module.css';

interface PlaceholderMediaSvgProps {
  contentType: ContentType;
  label: string;
}

export function PlaceholderMediaSvg({ contentType, label }: PlaceholderMediaSvgProps) {
  return (
    <div className={styles.wrapper} aria-label={label}>
      <span className={styles.typePill}>{label}</span>
      {contentType === 'video' ? (
        <svg className={styles.svg} viewBox="0 0 320 180" role="img" aria-hidden="true">
          <defs>
            <linearGradient id="vidGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#312e81" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#vidGrad)" />
          <rect x="24" y="26" width="272" height="128" rx="12" fill="rgba(255,255,255,0.09)" />
          <circle cx="160" cy="86" r="28" fill="rgba(255,255,255,0.92)" />
          <polygon points="152,73 176,86 152,99" fill="#4f46e5" />
          <rect x="44" y="132" width="232" height="6" rx="3" fill="rgba(255,255,255,0.25)" />
          <rect x="44" y="132" width="96" height="6" rx="3" fill="#a5b4fc" />
        </svg>
      ) : contentType === 'audio' ? (
        <svg className={styles.svg} viewBox="0 0 320 180" role="img" aria-hidden="true">
          <defs>
            <linearGradient id="audGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#audGrad)" />
          <g fill="rgba(255,255,255,0.88)">
            <rect x="52" y="74" width="10" height="32" rx="5" />
            <rect x="72" y="54" width="10" height="72" rx="5" />
            <rect x="92" y="64" width="10" height="52" rx="5" />
            <rect x="112" y="42" width="10" height="96" rx="5" />
            <rect x="132" y="68" width="10" height="44" rx="5" />
            <rect x="152" y="48" width="10" height="84" rx="5" />
            <rect x="172" y="60" width="10" height="60" rx="5" />
            <rect x="192" y="38" width="10" height="104" rx="5" />
            <rect x="212" y="66" width="10" height="48" rx="5" />
            <rect x="232" y="52" width="10" height="76" rx="5" />
            <rect x="252" y="72" width="10" height="36" rx="5" />
          </g>
        </svg>
      ) : contentType === 'image' ? (
        <svg className={styles.svg} viewBox="0 0 320 180" role="img" aria-hidden="true">
          <defs>
            <linearGradient id="imgGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#be185d" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#imgGrad)" />
          <rect x="44" y="24" width="232" height="132" rx="12" fill="rgba(255,255,255,0.16)" />
          <circle cx="110" cy="64" r="16" fill="rgba(255,255,255,0.9)" />
          <path d="M58 142 L128 84 L176 122 L212 96 L262 142 Z" fill="rgba(255,255,255,0.88)" />
        </svg>
      ) : (
        <svg className={styles.svg} viewBox="0 0 320 180" role="img" aria-hidden="true">
          <defs>
            <linearGradient id="pdfGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#pdfGrad)" />
          <rect x="98" y="20" width="124" height="140" rx="8" fill="#ffffff" />
          <polygon points="196,20 222,46 196,46" fill="#cbd5e1" />
          <rect x="116" y="42" width="60" height="10" rx="4" fill="#ef4444" />
          <rect x="116" y="66" width="88" height="8" rx="4" fill="#94a3b8" />
          <rect x="116" y="84" width="88" height="8" rx="4" fill="#cbd5e1" />
          <rect x="116" y="102" width="70" height="8" rx="4" fill="#cbd5e1" />
          <rect x="116" y="120" width="82" height="8" rx="4" fill="#e2e8f0" />
        </svg>
      )}
    </div>
  );
}
