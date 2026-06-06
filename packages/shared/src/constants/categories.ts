import { CardCategory } from '../types/card';

export interface CategoryMeta {
  id: CardCategory;
  name: string;
  icon: string;
  color: string;
  gradient: string;
  description: string;
  externalApiId: string | null;
}

export const CATEGORIES: Record<CardCategory, CategoryMeta> = {
  [CardCategory.POKEMON]: {
    id: CardCategory.POKEMON,
    name: 'Pokémon',
    icon: '⚡',
    color: '#FFCB05',
    gradient: 'linear-gradient(135deg, #FFCB05, #FF6B35)',
    description: 'Pokémon Trading Card Game',
    externalApiId: 'pokemon-tcg',
  },
  [CardCategory.MAGIC]: {
    id: CardCategory.MAGIC,
    name: 'Magic: The Gathering',
    icon: '🔮',
    color: '#A855F7',
    gradient: 'linear-gradient(135deg, #A855F7, #6366F1)',
    description: 'Magic: The Gathering collectible cards',
    externalApiId: 'scryfall',
  },
  [CardCategory.ONE_PIECE]: {
    id: CardCategory.ONE_PIECE,
    name: 'One Piece',
    icon: '🏴‍☠️',
    color: '#EF4444',
    gradient: 'linear-gradient(135deg, #EF4444, #DC2626)',
    description: 'One Piece Card Game',
    externalApiId: null,
  },
  [CardCategory.PANINI]: {
    id: CardCategory.PANINI,
    name: 'Panini',
    icon: '⚽',
    color: '#22C55E',
    gradient: 'linear-gradient(135deg, #22C55E, #16A34A)',
    description: 'Panini stickers and trading cards',
    externalApiId: null,
  },
  [CardCategory.LORCANA]: {
    id: CardCategory.LORCANA,
    name: 'Lorcana',
    icon: '✨',
    color: '#3B82F6',
    gradient: 'linear-gradient(135deg, #3B82F6, #2563EB)',
    description: 'Disney Lorcana Trading Card Game',
    externalApiId: null,
  },
  [CardCategory.YUGIOH]: {
    id: CardCategory.YUGIOH,
    name: 'Yu-Gi-Oh!',
    icon: '🃏',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg, #F59E0B, #D97706)',
    description: 'Yu-Gi-Oh! Trading Card Game',
    externalApiId: 'ygoprodeck',
  },
  [CardCategory.FUNKO]: {
    id: CardCategory.FUNKO,
    name: 'Funko Pop!',
    icon: '🎭',
    color: '#EC4899',
    gradient: 'linear-gradient(135deg, #EC4899, #DB2777)',
    description: 'Funko Pop! vinyl figures',
    externalApiId: null,
  },
  [CardCategory.LEGO]: {
    id: CardCategory.LEGO,
    name: 'LEGO',
    icon: '🧱',
    color: '#F97316',
    gradient: 'linear-gradient(135deg, #F97316, #EA580C)',
    description: 'LEGO collectible sets and minifigures',
    externalApiId: 'bricklink',
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);
