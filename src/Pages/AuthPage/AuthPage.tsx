import { AppLogo } from '../../components/AppLogo/AppLogo.tsx';
import { Button } from '../../components/Button/Button.tsx';
import { TextInput } from '../../components/Input/TextInput.tsx';
import { Spinner } from '../../components/Spinner/Spinner.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import type { AppLocale } from '../../i18n/i18n.types.ts';
import { AUTH_PAGE_STRINGS } from './AuthPage.strings.ts';
import styles from './AuthPage.module.css';
import { useAuthPage } from './AuthPageHook.ts';

export function AuthPage() {
  const { locale, setLocale, selectStrings, tShared } = useI18n();
  const strings = selectStrings(AUTH_PAGE_STRINGS);
  const vm = useAuthPage();

  return (
    <main className={styles.page}>
      <header className={styles.topBar}>
        <AppLogo name={tShared('appName')} tagline={tShared('appTagline')} size="lg" />
        <select
          aria-label={tShared('languageLabel')}
          className={styles.localeSelect}
          value={locale}
          onChange={(e) => setLocale(e.target.value as AppLocale)}
        >
          <option value="en">{tShared('localeEn')}</option>
          <option value="ar">{tShared('localeAr')}</option>
        </select>
      </header>

      <div className={styles.grid}>
        <section className={styles.panel}>
          <h1 className={styles.heroTitle}>{strings.heroTitle}</h1>
          <p className={styles.heroSubtitle}>{strings.heroSubtitle}</p>

          <div className={styles.tabs} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={vm.mode === 'login'}
              className={`${styles.tabBtn} ${vm.mode === 'login' ? styles.tabActive : ''}`}
              onClick={() => vm.setMode('login')}
            >
              {strings.tabLogin}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={vm.mode === 'register'}
              className={`${styles.tabBtn} ${vm.mode === 'register' ? styles.tabActive : ''}`}
              onClick={() => vm.setMode('register')}
            >
              {strings.tabRegister}
            </button>
          </div>

          <form className={styles.form} onSubmit={vm.handleSubmit}>
            {vm.mode === 'register' ? (
              <>
                <TextInput
                  id="auth-name"
                  label={strings.displayNameLabel}
                  value={vm.displayName}
                  onChange={(e) => vm.setDisplayName(e.target.value)}
                  required
                />
                <TextInput
                  id="auth-bio"
                  label={strings.bioLabel}
                  value={vm.bio}
                  onChange={(e) => vm.setBio(e.target.value)}
                />
              </>
            ) : null}

            <TextInput
              id="auth-email"
              type="email"
              label={strings.emailLabel}
              value={vm.email}
              onChange={(e) => vm.setEmail(e.target.value)}
              required
            />
            <TextInput
              id="auth-password"
              type="password"
              label={strings.passwordLabel}
              value={vm.password}
              onChange={(e) => vm.setPassword(e.target.value)}
              required
            />

            {vm.error ? (
              <div className={styles.errorBox} role="alert">
                {vm.error}
              </div>
            ) : null}

            <Button type="submit" loading={vm.submitting && !vm.busyDemoId} disabled={vm.submitting} fullWidth>
              {vm.submitting && !vm.busyDemoId
                ? strings.submitting
                : vm.mode === 'login'
                  ? strings.submitLogin
                  : strings.submitRegister}
            </Button>
          </form>
        </section>

        <aside className={styles.panel}>
          <h2>{strings.demoHeading}</h2>
          <p className={styles.heroSubtitle}>{strings.demoSubheading}</p>
          <div className={styles.demoList}>
            {vm.loadingDemos ? <Spinner size="md" label={tShared('loadingText')} centered /> : null}
            {vm.demoAccounts.map((acc) => (
              <div key={acc.id} className={styles.demoCard}>
                <div>
                  <div className={styles.demoName}>{acc.displayName}</div>
                  <div className={styles.demoMeta}>{acc.email}</div>
                  <div className={styles.demoMeta}>{acc.bio}</div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={vm.busyDemoId === acc.id}
                  disabled={vm.submitting}
                  onClick={() => vm.handleDemoLogin(acc.id)}
                >
                  {strings.demoLoginBtn} {acc.displayName.split(' ')[0]}
                </Button>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
