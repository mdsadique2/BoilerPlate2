import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import type { ProfileMode } from '../../api/types.ts';
import { AppLogo } from '../../components/AppLogo/AppLogo.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import type { AppLocale } from '../../i18n/i18n.types.ts';
import { useAuth } from '../../state/AuthContext.tsx';
import { CartCheckoutModal } from '../CartCheckoutModal/CartCheckoutModal.tsx';
import styles from './AppShell.module.css';

interface AppShellProps {
  children: ReactNode;
  onPurchaseCompleted?: () => void;
}

export function AppShell({ children, onPurchaseCompleted }: AppShellProps) {
  const { user, profileMode, setProfileMode, cartItems, logout } = useAuth();
  const { locale, setLocale, tShared } = useI18n();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);

  const handleModeChange = (mode: ProfileMode) => {
    setProfileMode(mode);
    if (mode === 'creator') {
      navigate('/creator/studio');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.topRow}>
            <NavLink to={profileMode === 'creator' ? '/creator/studio' : '/dashboard'} className={styles.brandLink}>
              <AppLogo name={tShared('appName')} tagline={tShared('appTagline')} />
            </NavLink>

            <div className={styles.modeSwitch} role="group" aria-label={tShared('modeCreator')}>
              <button
                type="button"
                className={`${styles.modeBtn} ${profileMode === 'buyer' ? styles.modeActiveBuyer : ''}`}
                aria-pressed={profileMode === 'buyer'}
                onClick={() => handleModeChange('buyer')}
              >
                {tShared('modeBuyer')}
              </button>
              <button
                type="button"
                className={`${styles.modeBtn} ${profileMode === 'creator' ? styles.modeActiveCreator : ''}`}
                aria-pressed={profileMode === 'creator'}
                onClick={() => handleModeChange('creator')}
              >
                {tShared('modeCreator')}
              </button>
            </div>
          </div>

          <div className={styles.bottomRow}>
            <nav className={styles.nav} aria-label="Primary Navigation">
            {profileMode === 'creator' ? (
              <>
                <NavLink
                  to="/creator/studio"
                  className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                >
                  {tShared('navStudio')}
                </NavLink>
                <NavLink
                  to="/creator/listings"
                  className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                >
                  {tShared('navListings')}
                </NavLink>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                >
                  {tShared('navDashboard')}
                </NavLink>
              </>
            ) : (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                >
                  {tShared('navDashboard')}
                </NavLink>
                <NavLink
                  to="/library"
                  className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                >
                  {tShared('navLibrary')}
                </NavLink>
                <NavLink
                  to="/creator/studio"
                  className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                >
                  {tShared('navStudio')}
                </NavLink>
              </>
            )}
          </nav>

          <div className={styles.utilities}>
            <select
              aria-label={tShared('languageLabel')}
              className={styles.localeSelect}
              value={locale}
              onChange={(e) => setLocale(e.target.value as AppLocale)}
            >
              <option value="en">{tShared('localeEn')}</option>
              <option value="ar">{tShared('localeAr')}</option>
            </select>

            <Button variant="secondary" size="sm" onClick={() => setCartOpen(true)}>
              {tShared('cartButton')} ({cartItems.length})
            </Button>

            {user ? <span className={styles.userBadge}>{user.displayName}</span> : null}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                navigate('/auth');
              }}
            >
              {tShared('logout')}
            </Button>
          </div>
          </div>
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <CartCheckoutModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckoutSuccess={() => {
          onPurchaseCompleted?.();
        }}
      />
    </div>
  );
}
