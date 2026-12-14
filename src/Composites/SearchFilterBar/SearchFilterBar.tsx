import type { ContentType } from '../../api/types.ts';
import { TextInput } from '../../components/Input/TextInput.tsx';
import { Select } from '../../components/Select/Select.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import styles from './SearchFilterBar.module.css';

export interface FilterValues {
  search: string;
  contentType: ContentType | 'all';
  category: string;
  sort: 'newest' | 'price_asc' | 'price_desc' | 'popular';
}

interface SearchFilterBarProps {
  idPrefix: string;
  values: FilterValues;
  categories: string[];
  includePopularSort?: boolean;
  onChange: (next: FilterValues) => void;
}

export function SearchFilterBar({
  idPrefix,
  values,
  categories,
  includePopularSort = false,
  onChange,
}: SearchFilterBarProps) {
  const { tShared } = useI18n();

  const sortOptions = [
    { value: 'newest', label: tShared('sortNewest') },
    ...(includePopularSort ? [{ value: 'popular', label: tShared('sortPopular') }] : []),
    { value: 'price_asc', label: tShared('sortPriceAsc') },
    { value: 'price_desc', label: tShared('sortPriceDesc') },
  ];

  return (
    <section className={styles.bar} aria-label="Search and Filters">
      <TextInput
        id={`${idPrefix}-search`}
        label={tShared('searchPlaceholder')}
        placeholder={tShared('searchPlaceholder')}
        value={values.search}
        onChange={(e) => onChange({ ...values, search: e.target.value })}
      />

      <Select
        id={`${idPrefix}-type`}
        label={tShared('typeAll')}
        value={values.contentType}
        onChange={(e) => onChange({ ...values, contentType: e.target.value as ContentType | 'all' })}
        options={[
          { value: 'all', label: tShared('typeAll') },
          { value: 'video', label: tShared('typeVideo') },
          { value: 'audio', label: tShared('typeAudio') },
          { value: 'image', label: tShared('typeImage') },
          { value: 'pdf', label: tShared('typePdf') },
        ]}
      />

      <Select
        id={`${idPrefix}-category`}
        label={tShared('categoryLabel')}
        value={values.category}
        onChange={(e) => onChange({ ...values, category: e.target.value })}
        options={[
          { value: 'all', label: tShared('categoryAll') },
          ...categories.map((cat) => ({ value: cat, label: cat })),
        ]}
      />

      <Select
        id={`${idPrefix}-sort`}
        label={tShared('sortNewest')}
        value={values.sort}
        onChange={(e) =>
          onChange({ ...values, sort: e.target.value as FilterValues['sort'] })
        }
        options={sortOptions}
      />
    </section>
  );
}
