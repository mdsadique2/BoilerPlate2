import type { LocalizedDict } from '../../i18n/i18n.types.ts';

export const CONTENT_VIEWER_STRINGS = {
  en: {
    backToDashboard: 'Back to Marketplace',
    backToLibrary: 'Go to User Library',
    viewerBadge: 'Active Content Session',
    usageRecordedNote: 'Usage event logged — feeds into system pricing & forecast signals.',
    purchasePriceLabel: 'Purchased For',
    currentPriceLabel: 'Current Listing Price',
    totalUsesLabel: 'Your / Total Uses',
    simulatedStageTitle: 'Simulated Content Experience',
    simulatedStageDesc:
      'Placeholder media stage for this classified digital asset. Buyers who purchased (or the creator) have full access here.',
    logAnotherUseBtn: 'Simulate Another Use',
  },
  ar: {
    backToDashboard: 'العودة إلى السوق الرقمي',
    backToLibrary: 'الانتقال إلى مكتبة المستخدم',
    viewerBadge: 'جلسة استخدام نشطة',
    usageRecordedNote: 'تم تسجيل الاستخدام — يغذي إشارات التسعير والتوقعات في النظام.',
    purchasePriceLabel: 'سعر الشراء',
    currentPriceLabel: 'السعر الحالي',
    totalUsesLabel: 'عدد الاستخدامات',
    simulatedStageTitle: 'تجربة عرض المحتوى المحاكاة',
    simulatedStageDesc:
      'منصة معاينة افتراضية لهذا المحتوى المصنف. يمتلك المشتري أو المنشئ صلاحية الوصول الكاملة هنا.',
    logAnotherUseBtn: 'محاكاة استخدام إضافي',
  },
} satisfies LocalizedDict<Record<string, string>>;
