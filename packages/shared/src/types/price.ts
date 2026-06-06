export interface PricePoint {
  date: string;
  priceCents: number;
  source: string;
}

export interface PriceHistory {
  cardId: string;
  current: PricePoint;
  points: PricePoint[];
  change24h: number;
  change7d: number;
  change30d: number;
  change1y: number;
  allTimeHighCents: number;
  allTimeLowCents: number;
  averagePriceCents: number;
  medianPriceCents: number;
  volume24h: number;
}

export interface PriceTrend {
  category: string;
  trend: 'up' | 'down' | 'stable';
  changePercentage: number;
  topGainers: { cardId: string; name: string; changePercentage: number }[];
  topLosers: { cardId: string; name: string; changePercentage: number }[];
}

export interface PriceAlert {
  id: string;
  userId: string;
  cardId: string;
  targetPriceCents: number;
  direction: 'above' | 'below';
  isTriggered: boolean;
  triggeredAt: string | null;
  createdAt: string;
}
