import { useEffect, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError } from '../../api/apiClient.ts';
import { creatorApi } from '../../api/creatorApi.ts';
import type { ContentType, ForecastResult, PriceEstimateResult } from '../../api/types.ts';

const SAMPLE_IDEAS: Array<{
  title: string;
  description: string;
  contentType: ContentType;
  category: string;
  sizeMb: string;
}> = [
  {
    title: 'Motion Prototyping Foundations',
    description: 'High-impact video module breaking down spring physics, layout transitions, and micro-interactions.',
    contentType: 'video',
    category: 'Design',
    sizeMb: '145',
  },
  {
    title: 'Cyberpunk UI Foley & Stems',
    description: 'Clean synthesized interface audio cues, transition swooshes, and ambient loops.',
    contentType: 'audio',
    category: 'Music & SFX',
    sizeMb: '36',
  },
  {
    title: 'Abstract Glassmorphism Wallpaper Set',
    description: 'Curated set of crisp high-resolution visual compositions for presentations and landing pages.',
    contentType: 'image',
    category: 'Design',
    sizeMb: '58',
  },
  {
    title: 'API Modularity & Pricing Playbook',
    description: 'Structured PDF architecture manual covering service boundaries, pricing engines, and forecasting.',
    contentType: 'pdf',
    category: 'Engineering',
    sizeMb: '16',
  },
];

export const CATEGORY_OPTIONS = ['Design', 'Engineering', 'Marketing', 'Education', 'Music & SFX'];

function detectContentTypeFromFile(file: File): ContentType {
  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  if (mime.startsWith('video/') || /\.(mp4|mov|webm|mkv)$/.test(name)) return 'video';
  if (mime.startsWith('audio/') || /\.(mp3|wav|ogg|flac|aac)$/.test(name)) return 'audio';
  if (mime.startsWith('image/') || /\.(png|jpg|jpeg|webp|gif|svg)$/.test(name)) return 'image';
  return 'pdf';
}

export function useCreatorStudioPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contentType, setContentType] = useState<ContentType>('video');
  const [category, setCategory] = useState('Engineering');
  const [sizeMb, setSizeMb] = useState('45');

  const [estimate, setEstimate] = useState<PriceEstimateResult | null>(null);
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [priceUsdInput, setPriceUsdInput] = useState('');
  const [horizonDays, setHorizonDays] = useState(14);

  const [estimating, setEstimating] = useState(false);
  const [forecasting, setForecasting] = useState(false);
  const [listing, setListing] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileSizeBytes = Math.max(1024, Math.round((Number(sizeMb) || 0) * 1024 * 1024));
  const enteredPriceCents = Math.round((Number(priceUsdInput) || 0) * 100);
  const isManualOverride =
    estimate !== null && enteredPriceCents > 0 && enteredPriceCents !== estimate.suggestedPriceCents;

  const handleFileInspect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const detectedType = detectContentTypeFromFile(file);
    setContentType(detectedType);
    const mb = Math.max(0.2, file.size / (1024 * 1024));
    setSizeMb(mb.toFixed(1));
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    setEstimate(null);
    setForecast(null);
  };

  const fillSample = () => {
    const pick = SAMPLE_IDEAS[Math.floor(Math.random() * SAMPLE_IDEAS.length)];
    setTitle(pick.title);
    setDescription(pick.description);
    setContentType(pick.contentType);
    setCategory(pick.category);
    setSizeMb(pick.sizeMb);
    setEstimate(null);
    setForecast(null);
    setError(null);
  };

  const handlePriceIt = async () => {
    if (!title.trim() || !description.trim()) {
      setError('Please enter a title and description before pricing.');
      return;
    }
    if ((Number(sizeMb) || 0) <= 0) {
      setError('File size must be greater than 0 MB.');
      return;
    }

    setEstimating(true);
    setError(null);
    try {
      const res = await creatorApi.estimatePrice({
        contentType,
        category,
        fileSizeBytes,
      });
      setEstimate(res.estimate);
      setPriceUsdInput((res.estimate.suggestedPriceCents / 100).toFixed(2));
      setHorizonDays(14);
      setForecast(res.defaultForecast);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to estimate price');
    } finally {
      setEstimating(false);
    }
  };

  // Recalculate forecast automatically when creator adjusts price or horizon (14..90 days)
  useEffect(() => {
    if (!estimate || enteredPriceCents < 100) return;

    const timer = window.setTimeout(() => {
      setForecasting(true);
      creatorApi
        .forecast({
          contentType,
          category,
          fileSizeBytes,
          suggestedPriceCents: estimate.suggestedPriceCents,
          targetPriceCents: enteredPriceCents,
          horizonDays,
        })
        .then((res) => setForecast(res.forecast))
        .catch(() => undefined)
        .finally(() => setForecasting(false));
    }, 180);

    return () => window.clearTimeout(timer);
  }, [estimate, enteredPriceCents, horizonDays, contentType, category, fileSizeBytes]);

  const handleAcceptSuggested = () => {
    if (!estimate) return;
    setPriceUsdInput((estimate.suggestedPriceCents / 100).toFixed(2));
  };

  const handleListIt = async () => {
    if (!estimate) return;
    if (enteredPriceCents < 100) {
      setError('Price must be at least $1.00 USD.');
      return;
    }

    setListing(true);
    setError(null);
    try {
      const draftRes = await creatorApi.createDraft({
        title: title.trim(),
        description: description.trim(),
        contentType,
        category,
        fileSizeBytes,
      });
      await creatorApi.listContent(draftRes.content.id, {
        priceCents: enteredPriceCents,
        suggestedPriceCents: estimate.suggestedPriceCents,
        pricingReason: estimate.summaryReason,
        pricingBreakdown: estimate.breakdown,
      });
      setPreviewOpen(false);
      navigate('/creator/listings');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to list content');
    } finally {
      setListing(false);
    }
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    contentType,
    setContentType,
    category,
    setCategory,
    sizeMb,
    setSizeMb,
    fileSizeBytes,
    estimate,
    forecast,
    priceUsdInput,
    setPriceUsdInput,
    enteredPriceCents,
    isManualOverride,
    horizonDays,
    setHorizonDays,
    estimating,
    forecasting,
    listing,
    previewOpen,
    setPreviewOpen,
    error,
    handleFileInspect,
    fillSample,
    handlePriceIt,
    handleAcceptSuggested,
    handleListIt,
  };
}
