import styles from './Spinner.module.css';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  centered?: boolean;
}

export function Spinner({ size = 'md', label, centered = false }: SpinnerProps) {
  return (
    <span
      className={`${styles.wrap} ${centered ? styles.centerBlock : ''}`}
      role="status"
      aria-live="polite"
      aria-label={label ?? 'Loading'}
    >
      <span className={`${styles.ring} ${styles[size]}`} aria-hidden="true" />
      {label ? <span>{label}</span> : null}
    </span>
  );
}
