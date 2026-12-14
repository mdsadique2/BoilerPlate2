import type { LocalizedDict } from '../../i18n/i18n.types.ts';

export const AUTH_PAGE_STRINGS = {
  en: {
    heroTitle: 'Content Pricing & Marketplace Simulator',
    heroSubtitle:
      'Switch seamlessly between Creator Studio and Buyer Dashboard. Test metadata pricing, 14–90 day demand forecasts, cart checkout, and closed-loop market signals.',
    tabLogin: 'Sign In',
    tabRegister: 'Create Account',
    emailLabel: 'Email Address',
    passwordLabel: 'Password',
    displayNameLabel: 'Display Name',
    bioLabel: 'Short Bio (Optional)',
    submitLogin: 'Sign In',
    submitRegister: 'Create Account',
    submitting: 'Signing in...',
    demoHeading: 'Quick Demo Accounts',
    demoSubheading: 'One-click login as a pre-seeded Creator & Buyer (password: password123)',
    demoLoginBtn: 'Enter as',
  },
  ar: {
    heroTitle: 'محاكي تسعير المحتوى والسوق الرقمي',
    heroSubtitle:
      'تنقّل بسهولة بين استوديو المنشئ ولوحة المشتري. اختبر تسعير البيانات الوصفية وتوقعات 14 إلى 90 يومًا وسلة الشراء والإشارات التفاعلية.',
    tabLogin: 'تسجيل الدخول',
    tabRegister: 'إنشاء حساب',
    emailLabel: 'البريد الإلكتروني',
    passwordLabel: 'كلمة المرور',
    displayNameLabel: 'الاسم الظاهر',
    bioLabel: 'نبذة قصيرة (اختياري)',
    submitLogin: 'دخول',
    submitRegister: 'إنشاء حساب',
    submitting: 'جارٍ الدخول...',
    demoHeading: 'حسابات تجريبية سريعة',
    demoSubheading: 'دخول بنقرة واحدة كمنشئ ومشترٍ مُعدّ مسبقًا',
    demoLoginBtn: 'الدخول باسم',
  },
} satisfies LocalizedDict<Record<string, string>>;
