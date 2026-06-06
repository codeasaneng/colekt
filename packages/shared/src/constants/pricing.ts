import { SubscriptionTier } from '../types/user';
import { PromotionTier } from '../types/marketplace';

export const FREE_CARD_LIMIT = 500;

export const SUBSCRIPTION_PRICES = {
  [SubscriptionTier.FREE]: {
    priceCents: 0,
    priceMonthly: '€0',
    cardLimit: FREE_CARD_LIMIT,
    features: [
      'Up to 500 cards',
      'Basic collection management',
      'Community matching',
      'Marketplace access',
    ],
  },
  [SubscriptionTier.PREMIUM]: {
    priceCents: 399,
    priceMonthly: '€3.99',
    cardLimit: Infinity,
    features: [
      'Unlimited cards',
      'Price alerts',
      'Advanced statistics',
      'Priority matching',
      'Export collection data',
      'AI condition grading',
      'No ads',
    ],
  },
} as const;

export const MARKETPLACE_COMMISSION_RATE = 0.05; // 5%

export const PROMOTION_PRICES = {
  [PromotionTier.NONE]: { priceCents: 0, durationDays: 0, label: 'Standard' },
  [PromotionTier.BASIC]: { priceCents: 200, durationDays: 7, label: 'Featured' },
  [PromotionTier.PREMIUM]: { priceCents: 500, durationDays: 14, label: 'Premium Featured' },
} as const;

export const SUPPORTED_CURRENCIES = ['EUR', 'USD', 'GBP'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const DEFAULT_CURRENCY: SupportedCurrency = 'EUR';
