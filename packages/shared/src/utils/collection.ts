import type { UserCard, CollectionStats, WantListItem } from '../types/collection';
import type { Card, CardCategory, CardCondition } from '../types/card';

export function calculateCollectionStats(
  userCards: UserCard[],
  allSetCards: Card[],
): CollectionStats {
  const totalCards = userCards.reduce((sum, uc) => sum + uc.quantity, 0);
  const uniqueCardIds = new Set(userCards.map((uc) => uc.cardId));
  const uniqueCards = uniqueCardIds.size;
  
  const totalValueCents = userCards.reduce(
    (sum, uc) => sum + (uc.currentValueCents ?? 0) * uc.quantity,
    0,
  );
  
  const totalInvestedCents = userCards.reduce(
    (sum, uc) => sum + (uc.purchasePriceCents ?? 0) * uc.quantity,
    0,
  );

  const profitLossCents = totalValueCents - totalInvestedCents;
  const profitLossPercentage = totalInvestedCents > 0
    ? profitLossCents / totalInvestedCents
    : 0;

  const totalSetCards = allSetCards.length;
  const completionPercentage = totalSetCards > 0 ? uniqueCards / totalSetCards : 0;
  const missingCards = Math.max(0, totalSetCards - uniqueCards);
  
  const duplicateCards = userCards.reduce(
    (sum, uc) => sum + Math.max(0, uc.quantity - 1),
    0,
  );

  const mostValuableCard = userCards.reduce<UserCard | null>(
    (best, card) => {
      if (!best) return card;
      return (card.currentValueCents ?? 0) > (best.currentValueCents ?? 0) ? card : best;
    },
    null,
  );

  const categoryBreakdown = {} as Record<CardCategory, number>;
  for (const uc of userCards) {
    const category = uc.card?.category;
    if (category) {
      categoryBreakdown[category] = (categoryBreakdown[category] ?? 0) + uc.quantity;
    }
  }

  const conditionBreakdown = {} as Record<CardCondition, number>;
  for (const uc of userCards) {
    conditionBreakdown[uc.condition] = (conditionBreakdown[uc.condition] ?? 0) + uc.quantity;
  }

  return {
    totalCards,
    uniqueCards,
    totalValueCents,
    totalInvestedCents,
    profitLossCents,
    profitLossPercentage,
    completionPercentage,
    missingCards,
    duplicateCards,
    mostValuableCard,
    categoryBreakdown,
    conditionBreakdown,
    valueHistory: [],
  };
}

export function calculateCompletionPercentage(
  ownedUniqueCount: number,
  totalSetCount: number,
): number {
  if (totalSetCount <= 0) return 0;
  return Math.min(ownedUniqueCount / totalSetCount, 1);
}

export function getWantList(
  allSetCards: Card[],
  ownedCardIds: Set<string>,
): Card[] {
  return allSetCards.filter((card) => !ownedCardIds.has(card.id));
}

export function groupCardsBySet(
  cards: UserCard[],
): Map<string, UserCard[]> {
  const groups = new Map<string, UserCard[]>();
  for (const card of cards) {
    const setId = card.card?.setId ?? 'unknown';
    const group = groups.get(setId) ?? [];
    group.push(card);
    groups.set(setId, group);
  }
  return groups;
}

export function findTradeableCards(userCards: UserCard[]): UserCard[] {
  return userCards.filter((uc) => uc.quantity > 1 || uc.isForTrade);
}
