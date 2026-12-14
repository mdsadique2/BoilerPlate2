import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ContentType } from '../../api/types.ts';
import { PlaceholderMediaSvg } from '../../components/PlaceholderMediaSvg/PlaceholderMediaSvg.tsx';
import { useI18n } from '../../i18n/I18nContext.tsx';
import styles from './ContentCard.module.css';

interface ContentCardProps {
  layout?: 'grid' | 'list';
  detailHref?: string;
  title: string;
  description: string;
  contentType: ContentType;
  category: string;
  fileSizeBytes: number;
  creatorDisplayName?: string;
  badges?: ReactNode;
  priceDisplay: string;
  priceSubtext?: string;
  extraMeta?: ReactNode;
  actions: ReactNode;
}

export function ContentCard({
  layout = 'grid',
  detailHref,
  title,
  description,
  contentType,
  category,
  fileSizeBytes,
  creatorDisplayName,
  badges,
  priceDisplay,
  priceSubtext,
  extraMeta,
  actions,
}: ContentCardProps) {
  const { tShared, formatBytes } = useI18n();

  const typeLabelMap: Record<ContentType, string> = {
    video: tShared('typeVideo'),
    audio: tShared('typeAudio'),
    image: tShared('typeImage'),
    pdf: tShared('typePdf'),
  };

  return (
    <article className={`${styles.card} ${layout === 'list' ? styles.cardList : ''}`}>
      <div className={styles.mediaWrap}>
        {detailHref ? (
          <Link to={detailHref} className={styles.mediaLink} aria-label={title}>
            <PlaceholderMediaSvg contentType={contentType} label={typeLabelMap[contentType]} />
          </Link>
        ) : (
          <PlaceholderMediaSvg contentType={contentType} label={typeLabelMap[contentType]} />
        )}
      </div>

      <div className={styles.body}>
        {badges ? <div className={styles.badgesRow}>{badges}</div> : null}

        {detailHref ? (
          <Link to={detailHref} className={styles.titleLink}>
            <h3 className={styles.title}>{title}</h3>
          </Link>
        ) : (
          <h3 className={styles.title}>{title}</h3>
        )}
        <p className={styles.description}>{description}</p>

        <div className={styles.metaGrid}>
          <span className={styles.metaItem}>
            <span>{tShared('categoryLabel')}:</span>
            <strong className={styles.metaStrong}>{category}</strong>
          </span>
          <span className={styles.metaItem}>
            <span>{tShared('fileSizeLabel')}:</span>
            <strong className={styles.metaStrong}>{formatBytes(fileSizeBytes)}</strong>
          </span>
          {creatorDisplayName ? (
            <span className={styles.metaItem}>
              <span>{tShared('creatorLabel')}:</span>
              <strong className={styles.metaStrong}>{creatorDisplayName}</strong>
            </span>
          ) : null}
          {extraMeta}
        </div>

        <footer className={styles.footer}>
          <div className={styles.priceBlock}>
            <span className={styles.priceMain}>{priceDisplay}</span>
            {priceSubtext ? <span className={styles.priceSub}>{priceSubtext}</span> : null}
          </div>
          <div className={styles.actions}>{actions}</div>
        </footer>
      </div>
    </article>
  );
}
