import type { LocalizedDict } from '../../i18n/i18n.types.ts';

export const PURCHASE_DASHBOARD_STRINGS = {
  en: {
    pageTitle: 'Marketplace',
    pageSubtitle: 'Discover digital content, add items to your cart, or jump right into content you already own.',
    openCartBtn: 'Review Cart & Checkout',
    emptyTitle: 'No matching listings found',
    emptyDescription: 'Try clearing your search or switching category/type filters.',
  },
  ar: {
    pageTitle: 'السوق الرقمي',
    pageSubtitle: 'استكشف المحتوى الرقمي وأضفه إلى السلة أو افتح مباشرة العناصر التي تمتلكها.',
    openCartBtn: 'مراجعة السلة وإتمام الشراء',
    emptyTitle: 'لا توجد عناصر مطابقة',
    emptyDescription: 'جرّب مسح نص البحث أو تغيير الفلاتر.',
  },
} satisfies LocalizedDict<Record<string, string>>;
