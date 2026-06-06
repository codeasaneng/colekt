import { CardCondition } from '../types/card';

export interface ConditionMeta {
  id: CardCondition;
  name: string;
  abbreviation: string;
  description: string;
  priceMultiplier: number;
  color: string;
}

export const CONDITIONS: Record<CardCondition, ConditionMeta> = {
  [CardCondition.NEAR_MINT]: {
    id: CardCondition.NEAR_MINT,
    name: 'Near Mint',
    abbreviation: 'NM',
    description: 'Card is in perfect or near-perfect condition. No visible wear, bends, or scratches.',
    priceMultiplier: 1.0,
    color: '#22C55E',
  },
  [CardCondition.EXCELLENT]: {
    id: CardCondition.EXCELLENT,
    name: 'Excellent',
    abbreviation: 'EX',
    description: 'Card shows minimal wear. May have very slight edge whitening or minor surface marks.',
    priceMultiplier: 0.85,
    color: '#84CC16',
  },
  [CardCondition.GOOD]: {
    id: CardCondition.GOOD,
    name: 'Good',
    abbreviation: 'GD',
    description: 'Card shows moderate wear. May have edge whitening, light scratches, or minor creases.',
    priceMultiplier: 0.65,
    color: '#EAB308',
  },
  [CardCondition.PLAYED]: {
    id: CardCondition.PLAYED,
    name: 'Played',
    abbreviation: 'PL',
    description: 'Card shows significant wear from regular play. Noticeable scratches, whitening, or creases.',
    priceMultiplier: 0.40,
    color: '#F97316',
  },
  [CardCondition.POOR]: {
    id: CardCondition.POOR,
    name: 'Poor',
    abbreviation: 'PR',
    description: 'Card is heavily damaged. Major creases, tears, water damage, or heavy wear.',
    priceMultiplier: 0.15,
    color: '#EF4444',
  },
};

export const CONDITION_LIST = Object.values(CONDITIONS);
