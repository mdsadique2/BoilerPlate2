import styles from './AppLogo.module.css';

interface AppLogoProps {
  name: string;
  tagline?: string;
  size?: 'md' | 'lg';
}

export function AppLogo({ name, tagline, size = 'md' }: AppLogoProps) {
  const dim = size === 'lg' ? 38 : 34;

  return (
    <span className={styles.brand}>
      <svg
        className={styles.icon}
        width={dim}
        height={dim}
        viewBox="0 0 40 40"
        fill="none"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="pricePulseGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#pricePulseGrad)" />
        {/* Stylized price tag outline */}
        <path
          d="M11 13.5C11 12.12 12.12 11 13.5 11H21.2C21.86 11 22.5 11.26 22.97 11.73L29.27 18.03C30.24 19 30.24 20.59 29.27 21.56L21.56 29.27C20.59 30.24 19 30.24 18.03 29.27L11.73 22.97C11.26 22.5 11 21.86 11 21.2V13.5Z"
          fill="rgba(255,255,255,0.16)"
          stroke="#ffffff"
          strokeWidth="1.8"
        />
        {/* Upward pricing forecast pulse */}
        <path
          d="M14.5 22L18 18.5L20.5 21L25.5 15.5"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* AI spark accent */}
        <circle cx="15.5" cy="15.5" r="1.6" fill="#a5f3fc" />
      </svg>
      <span className={styles.textStack}>
        <span className={`${styles.title} ${size === 'lg' ? styles.titleLg : ''}`}>{name}</span>
        {tagline ? <span className={styles.tagline}>{tagline}</span> : null}
      </span>
    </span>
  );
}
