import styles from './ViewToggle.module.css';

export type ViewMode = 'grid' | 'list';

interface ViewToggleProps {
  value: ViewMode;
  ariaLabel: string;
  gridLabel: string;
  listLabel: string;
  onChange: (mode: ViewMode) => void;
}

export function ViewToggle({
  value,
  ariaLabel,
  gridLabel,
  listLabel,
  onChange,
}: ViewToggleProps) {
  return (
    <div className={styles.group} role="group" aria-label={ariaLabel}>
      <button
        type="button"
        className={`${styles.option} ${value === 'grid' ? styles.active : ''}`}
        aria-pressed={value === 'grid'}
        onClick={() => onChange('grid')}
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" />
          <rect x="9" y="1.5" width="5.5" height="5.5" rx="1" />
          <rect x="1.5" y="9" width="5.5" height="5.5" rx="1" />
          <rect x="9" y="9" width="5.5" height="5.5" rx="1" />
        </svg>
        <span>{gridLabel}</span>
      </button>

      <button
        type="button"
        className={`${styles.option} ${value === 'list' ? styles.active : ''}`}
        aria-pressed={value === 'list'}
        onClick={() => onChange('list')}
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <rect x="1.5" y="2.5" width="13" height="2.4" rx="1" />
          <rect x="1.5" y="6.8" width="13" height="2.4" rx="1" />
          <rect x="1.5" y="11.1" width="13" height="2.4" rx="1" />
        </svg>
        <span>{listLabel}</span>
      </button>
    </div>
  );
}
