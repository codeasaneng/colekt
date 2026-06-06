import type { UserCard, WantListItem } from "../types";

export interface TradeMatch {
  userId: string;
  matchScore: number;
  theyHave: UserCard[];
  youHave: UserCard[];
  valueParityScore: number;
}

export function calculateTradeMatch(
  myWants: WantListItem[],
  myTradeBinder: UserCard[],
  theirWants: WantListItem[],
  theirTradeBinder: UserCard[]
): TradeMatch | null {
  const theyHave = theirTradeBinder.filter(card => 
    myWants.some(want => want.cardId === card.cardId)
  );

  const youHave = myTradeBinder.filter(card => 
    theirWants.some(want => want.cardId === card.cardId)
  );

  if (theyHave.length === 0 || youHave.length === 0) {
    return null;
  }

  const theyHaveValue = theyHave.reduce((acc, card) => acc + (card.currentValueCents || 0), 0);
  const youHaveValue = youHave.reduce((acc, card) => acc + (card.currentValueCents || 0), 0);

  const totalValue = theyHaveValue + youHaveValue;
  const valueDifference = Math.abs(theyHaveValue - youHaveValue);
  
  const valueParityScore = totalValue > 0 
    ? Math.max(0, 100 - (valueDifference / totalValue) * 100) 
    : 100;

  const baseMatchScore = Math.min(100, ((theyHave.length + youHave.length) * 10));
  
  const finalScore = Math.round((baseMatchScore * 0.4) + (valueParityScore * 0.6));

  return {
    userId: theirTradeBinder[0]?.userId || "unknown",
    matchScore: finalScore,
    theyHave,
    youHave,
    valueParityScore: Math.round(valueParityScore)
  };
}
