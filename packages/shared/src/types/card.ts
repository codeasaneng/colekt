export enum CardCategory {
  POKEMON = 'pokemon',
  MAGIC = 'magic',
  ONE_PIECE = 'one_piece',
  PANINI = 'panini',
  LORCANA = 'lorcana',
  YUGIOH = 'yugioh',
  FUNKO = 'funko',
  LEGO = 'lego',
}

export enum CardCondition {
  NEAR_MINT = 'near_mint',
  EXCELLENT = 'excellent',
  GOOD = 'good',
  PLAYED = 'played',
  POOR = 'poor',
}

export enum CardRarity {
  COMMON = 'common',
  UNCOMMON = 'uncommon',
  RARE = 'rare',
  ULTRA_RARE = 'ultra_rare',
  SECRET_RARE = 'secret_rare',
  MYTHIC = 'mythic',
  LEGENDARY = 'legendary',
  PROMO = 'promo',
  SPECIAL = 'special',
}

export enum CardLanguage {
  EN = 'en',
  PT = 'pt',
  ES = 'es',
  FR = 'fr',
  DE = 'de',
  IT = 'it',
  JA = 'ja',
  KO = 'ko',
  ZH = 'zh',
}

export interface Card {
  id: string;
  externalId: string | null;
  category: CardCategory;
  setId: string;
  name: string;
  localizedNames: Record<string, string>;
  number: string;
  rarity: CardRarity;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  description: string | null;
  artist: string | null;
  language: CardLanguage;
  releaseDate: string | null;
  averagePriceCents: number | null;
  lowestPriceCents: number | null;
  highestPriceCents: number | null;
  lastPriceUpdateAt: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CardSet {
  id: string;
  category: CardCategory;
  name: string;
  localizedNames: Record<string, string>;
  code: string;
  releaseDate: string | null;
  totalCards: number;
  imageUrl: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CardSearchFilters {
  query?: string;
  category?: CardCategory;
  setId?: string;
  rarity?: CardRarity[];
  minPriceCents?: number;
  maxPriceCents?: number;
  language?: CardLanguage;
  sortBy?: 'name' | 'price_asc' | 'price_desc' | 'rarity' | 'release_date';
  page?: number;
  limit?: number;
}
