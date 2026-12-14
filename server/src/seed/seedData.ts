import type { BuyerService } from '../modules/buyer-service/buyer.service.ts';
import type { CreatorRepository } from '../modules/creator-service/creator.repository.ts';
import type { ContentType } from '../modules/creator-service/creator.types.ts';
import type { UserRepository } from '../modules/user-service/user.repository.ts';
import type { UserService } from '../modules/user-service/user.service.ts';

interface SeedContentSpec {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  contentType: ContentType;
  category: string;
  fileSizeBytes: number;
  suggestedPriceCents: number;
  priceCents: number;
  pricingReason: string;
}

const SEED_CONTENTS: SeedContentSpec[] = [
  {
    id: 'cnt_seed_01',
    creatorId: 'usr_alex',
    title: 'Modular Design Systems in Motion',
    description: 'Walkthrough series covering token architecture, responsive spacing, and interactive component previews.',
    contentType: 'video',
    category: 'Design',
    fileSizeBytes: 310 * 1024 * 1024,
    suggestedPriceCents: 3800,
    priceCents: 3800,
    pricingReason: 'Video format baseline ($24.00) + flagship payload 310 MB (+$13.50) + strong Design benchmark.',
  },
  {
    id: 'cnt_seed_02',
    creatorId: 'usr_alex',
    title: 'Ambient Focus Loops Pack Vol. 2',
    description: 'Seamless spatial synth textures and subtle percussive beds engineered for deep work sessions.',
    contentType: 'audio',
    category: 'Music & SFX',
    fileSizeBytes: 84 * 1024 * 1024,
    suggestedPriceCents: 1950,
    priceCents: 1800,
    pricingReason: 'Audio format baseline ($12.00) + rich 84 MB package (+$7.50) adjusted for competitive entry.',
  },
  {
    id: 'cnt_seed_03',
    creatorId: 'usr_maya',
    title: 'Distributed Pricing Engine Blueprint',
    description: 'Illustrated architectural handbook detailing elasticity curves, benchmark signals, and multi-currency schemas.',
    contentType: 'pdf',
    category: 'Engineering',
    fileSizeBytes: 18 * 1024 * 1024,
    suggestedPriceCents: 1700,
    priceCents: 1700,
    pricingReason: 'Text/PDF format baseline ($14.00) + standard 18 MB payload (+$3.00).',
  },
  {
    id: 'cnt_seed_04',
    creatorId: 'usr_maya',
    title: 'Editorial Gradient & Mesh Backgrounds',
    description: 'Curated set of crisp vector-inspired raster textures tailored for product hero banners and decks.',
    contentType: 'image',
    category: 'Design',
    fileSizeBytes: 42 * 1024 * 1024,
    suggestedPriceCents: 1200,
    priceCents: 1450,
    pricingReason: 'Image format baseline ($9.00) + standard 42 MB payload (+$3.00); manual premium set by creator.',
  },
  {
    id: 'cnt_seed_05',
    creatorId: 'usr_maya',
    title: 'Micro-Interaction Prototyping Clinic',
    description: 'Step-by-step video workshop demonstrating state transitions, accessible modals, and RTL layout mirroring.',
    contentType: 'video',
    category: 'Engineering',
    fileSizeBytes: 195 * 1024 * 1024,
    suggestedPriceCents: 3150,
    priceCents: 3150,
    pricingReason: 'Video format baseline ($24.00) + rich 195 MB package (+$7.50).',
  },
  {
    id: 'cnt_seed_06',
    creatorId: 'usr_maya',
    title: 'UI Sound Feedback Kit',
    description: 'Subtle clicks, confirmation chimes, and notification cues mastered for web and mobile applications.',
    contentType: 'audio',
    category: 'Music & SFX',
    fileSizeBytes: 12 * 1024 * 1024,
    suggestedPriceCents: 1500,
    priceCents: 1500,
    pricingReason: 'Audio format baseline ($12.00) + standard 12 MB payload (+$3.00).',
  },
  {
    id: 'cnt_seed_07',
    creatorId: 'usr_sam',
    title: 'SaaS Launch Metrics Field Guide',
    description: 'Actionable PDF playbook on cohort retention, conversion funnels, and 90-day revenue forecasting.',
    contentType: 'pdf',
    category: 'Marketing',
    fileSizeBytes: 9 * 1024 * 1024,
    suggestedPriceCents: 1700,
    priceCents: 1700,
    pricingReason: 'Text/PDF format baseline ($14.00) + standard 9 MB payload (+$3.00).',
  },
  {
    id: 'cnt_seed_08',
    creatorId: 'usr_sam',
    title: 'Isometric Product Workflow Icons',
    description: 'High-resolution illustration pack depicting creator studios, analytics graphs, and digital storefronts.',
    contentType: 'image',
    category: 'Marketing',
    fileSizeBytes: 68 * 1024 * 1024,
    suggestedPriceCents: 1650,
    priceCents: 1650,
    pricingReason: 'Image format baseline ($9.00) + rich 68 MB package (+$7.50).',
  },
  {
    id: 'cnt_seed_09',
    creatorId: 'usr_sam',
    title: 'Creator Economy Monetization Deep Dive',
    description: 'Recorded keynote + Q&A analyzing bundle pricing, buyer psychology, and long-tail catalog growth.',
    contentType: 'video',
    category: 'Education',
    fileSizeBytes: 420 * 1024 * 1024,
    suggestedPriceCents: 3750,
    priceCents: 3500,
    pricingReason: 'Video format baseline ($24.00) + studio payload 420 MB (+$13.50) with creator discount.',
  },
  {
    id: 'cnt_seed_10',
    creatorId: 'usr_sam',
    title: 'Podcast Intro & Outro Stingers',
    description: 'Clean broadcast-ready musical bumpers in warm acoustic and electronic variations.',
    contentType: 'audio',
    category: 'Marketing',
    fileSizeBytes: 28 * 1024 * 1024,
    suggestedPriceCents: 1500,
    priceCents: 1500,
    pricingReason: 'Audio format baseline ($12.00) + standard 28 MB payload (+$3.00).',
  },
  {
    id: 'cnt_seed_11',
    creatorId: 'usr_alex',
    title: 'Accessible Typography Cheat Sheet',
    description: 'Quick-reference PDF covering contrast ratios, logical CSS spacing, and multilingual RTL typography.',
    contentType: 'pdf',
    category: 'Education',
    fileSizeBytes: 3.5 * 1024 * 1024,
    suggestedPriceCents: 1300,
    priceCents: 1300,
    pricingReason: 'Text/PDF format baseline ($14.00) + compact 3.5 MB payload (-$1.00).',
  },
  {
    id: 'cnt_seed_12',
    creatorId: 'usr_maya',
    title: 'Studio Lighting Reference Frames',
    description: 'Color-calibrated still frames showcasing three-point lighting setups for creator recordings.',
    contentType: 'image',
    category: 'Education',
    fileSizeBytes: 115 * 1024 * 1024,
    suggestedPriceCents: 1650,
    priceCents: 1650,
    pricingReason: 'Image format baseline ($9.00) + rich 115 MB package (+$7.50).',
  },
];

export function seedInitialData(params: {
  userRepo: UserRepository;
  userService: UserService;
  creatorRepo: CreatorRepository;
  buyerService: BuyerService;
}): void {
  const alreadySeeded = params.userRepo.countAll() > 0 || params.creatorRepo.countAll() > 0;
  if (!alreadySeeded) {
    seedCoreCatalog(params);
  }

  backfillPriceHistory(params.creatorRepo);
}

function backfillPriceHistory(creatorRepo: CreatorRepository): void {
  const contents = creatorRepo.findAll();
  const nowMs = Date.now();

  contents.forEach((item, idx) => {
    if (creatorRepo.getPriceHistory(item.id).length > 0) {
      return;
    }

    const baseSuggested = item.suggestedPriceCents || item.priceCents || 1200;
    const finalPrice = item.priceCents || baseSuggested;
    const anchorMs = item.listedAt ? new Date(item.listedAt).getTime() : nowMs - 1000 * 60 * 60 * 24 * 8;

    const step1 = Math.max(200, Math.round((baseSuggested * 0.9) / 50) * 50);
    const step2 = baseSuggested;
    const step3 =
      finalPrice !== baseSuggested
        ? Math.round(((baseSuggested + finalPrice) / 2) / 50) * 50
        : Math.max(200, baseSuggested + (idx % 2 === 0 ? 150 : -100));

    const points = [
      {
        offsetDays: 8,
        priceCents: step1,
        suggestedPriceCents: step1,
        isManualPrice: false,
        reason: 'Initial draft pricing estimate',
      },
      {
        offsetDays: 5,
        priceCents: step2,
        suggestedPriceCents: step2,
        isManualPrice: false,
        reason: 'System market benchmark recalibration',
      },
      {
        offsetDays: 2,
        priceCents: step3,
        suggestedPriceCents: step2,
        isManualPrice: step3 !== step2,
        reason: step3 !== step2 ? 'Creator promotional price test' : 'Catalog demand adjustment',
      },
      {
        offsetDays: 0,
        priceCents: finalPrice,
        suggestedPriceCents: baseSuggested,
        isManualPrice: item.isManualPrice,
        reason: item.isManualPrice ? 'Current manual creator listing price' : 'Current system suggested price',
      },
    ];

    points.forEach((pt, ptIdx) => {
      const recordedAt = new Date(Math.min(nowMs, anchorMs + (8 - pt.offsetDays) * 1000 * 60 * 60 * 24)).toISOString();
      creatorRepo.addPriceHistory({
        id: `ph_seed_${item.id}_${ptIdx}`,
        contentId: item.id,
        priceCents: pt.priceCents,
        suggestedPriceCents: pt.suggestedPriceCents,
        currency: item.currency,
        isManualPrice: pt.isManualPrice,
        reason: pt.reason,
        recordedAt,
      });
    });
  });
}

function seedCoreCatalog(params: {
  userRepo: UserRepository;
  userService: UserService;
  creatorRepo: CreatorRepository;
  buyerService: BuyerService;
}): void {

  const baseTime = new Date(Date.now() - 1000 * 60 * 60 * 24 * 10);

  params.userService.seedUser({
    id: 'usr_alex',
    email: 'alex@sim.dev',
    password: 'password123',
    displayName: 'Alex Rivera',
    bio: 'Design Technologist & Audio Creator',
    createdAt: baseTime.toISOString(),
  });

  params.userService.seedUser({
    id: 'usr_maya',
    email: 'maya@sim.dev',
    password: 'password123',
    displayName: 'Maya Chen',
    bio: 'Systems Architect & Educator',
    createdAt: baseTime.toISOString(),
  });

  params.userService.seedUser({
    id: 'usr_sam',
    email: 'sam@sim.dev',
    password: 'password123',
    displayName: 'Samir Patel',
    bio: 'Growth Strategist & Media Producer',
    createdAt: baseTime.toISOString(),
  });

  SEED_CONTENTS.forEach((item, index) => {
    const listedAt = new Date(baseTime.getTime() + index * 1000 * 60 * 60 * 6).toISOString();
    params.creatorRepo.create({
      id: item.id,
      creatorId: item.creatorId,
      title: item.title,
      description: item.description,
      contentType: item.contentType,
      category: item.category,
      fileSizeBytes: Math.round(item.fileSizeBytes),
      placeholderSvgKey: `placeholder-${item.contentType}-svg`,
      suggestedPriceCents: item.suggestedPriceCents,
      priceCents: item.priceCents,
      currency: 'USD',
      isManualPrice: item.priceCents !== item.suggestedPriceCents,
      pricingReason: item.pricingReason,
      pricingBreakdown: [
        {
          factorKey: 'seed_baseline',
          label: 'Initial System Benchmark',
          adjustmentCents: item.suggestedPriceCents,
          explanation: item.pricingReason,
        },
      ],
      status: 'listed',
      createdAt: listedAt,
      updatedAt: listedAt,
      listedAt,
      delistedAt: null,
    });
  });

  // Historical purchases so Alex, Maya, and Sam have realistic purchased libraries & live market signals
  const twoDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString();
  const oneDayAgo = new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString();

  params.buyerService.checkout('usr_alex', ['cnt_seed_03', 'cnt_seed_08'], twoDaysAgo);
  params.buyerService.checkout('usr_maya', ['cnt_seed_01', 'cnt_seed_07', 'cnt_seed_10'], twoDaysAgo);
  params.buyerService.checkout('usr_sam', ['cnt_seed_02', 'cnt_seed_05', 'cnt_seed_06'], oneDayAgo);

  // Record simulated usage events to enrich market signals
  params.buyerService.useContent('usr_alex', 'cnt_seed_03');
  params.buyerService.useContent('usr_maya', 'cnt_seed_01');
  params.buyerService.useContent('usr_sam', 'cnt_seed_05');
}
