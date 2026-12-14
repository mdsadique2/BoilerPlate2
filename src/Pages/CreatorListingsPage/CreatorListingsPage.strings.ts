import type { LocalizedDict } from '../../i18n/i18n.types.ts';

export const CREATOR_LISTINGS_STRINGS = {
  en: {
    pageTitle: 'My Creator Listings',
    pageSubtitle: 'Manage content you have created, inspect sales/usage signals, use your own assets, or delist items.',
    createNewBtn: '+ Create New Content',
    delistBtn: 'Delist',
    delistingBtn: 'Delisting...',
    emptyTitle: 'No content created yet',
    emptyDescription: 'Head to Creator Studio to classify new content, estimate its price, and list it on the marketplace.',
    statsListed: 'Active Listings',
    statsPurchases: 'Total Purchases',
    statsUses: 'Total Uses',
  },
  ar: {
    pageTitle: 'قوائم المنشئ الخاصة بي',
    pageSubtitle: 'أدِر المحتوى الذي أنشأته وراقب المبيعات والاستخدامات أو ألغِ عرض العناصر.',
    createNewBtn: '+ إنشاء محتوى جديد',
    delistBtn: 'إلغاء العرض',
    delistingBtn: 'جارٍ الإلغاء...',
    emptyTitle: 'لم يتم إنشاء أي محتوى بعد',
    emptyDescription: 'انتقل إلى استوديو الإنشاء لتصنيف محتوى جديد وتسعيره وعرضه في السوق.',
    statsListed: 'العروض النشطة',
    statsPurchases: 'إجمالي المبيعات',
    statsUses: 'إجمالي الاستخدامات',
  },
} satisfies LocalizedDict<Record<string, string>>;
