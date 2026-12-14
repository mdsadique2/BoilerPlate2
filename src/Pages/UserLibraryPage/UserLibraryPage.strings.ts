import type { LocalizedDict } from '../../i18n/i18n.types.ts';

export const USER_LIBRARY_STRINGS = {
  en: {
    pageTitle: 'My Purchased Library',
    pageSubtitle: 'All content you have purchased, with purchase price, current listing price, and instant access.',
    purchasePriceLabel: 'Paid',
    currentPriceLabel: 'Current price',
    purchasedOnLabel: 'Purchased',
    emptyTitle: 'No purchased content yet',
    emptyDescription: 'Browse the Marketplace to unlock video, audio, image, or PDF content.',
    browseBtn: 'Go to Marketplace',
  },
  ar: {
    pageTitle: 'مكتبة المشتريات الخاصة بي',
    pageSubtitle: 'كل المحتوى الذي اشتريته مع سعر الشراء والسعر الحالي وإمكانية الاستخدام الفوري.',
    purchasePriceLabel: 'سعر الشراء',
    currentPriceLabel: 'السعر الحالي',
    purchasedOnLabel: 'تاريخ الشراء',
    emptyTitle: 'لا يوجد محتوى مشترى بعد',
    emptyDescription: 'تصفح السوق الرقمي لشراء محتوى فيديو أو صوت أو صور أو PDF.',
    browseBtn: 'الانتقال إلى السوق الرقمي',
  },
} satisfies LocalizedDict<Record<string, string>>;
