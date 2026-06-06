export enum TradeStatus {
  PROPOSED = 'proposed',
  COUNTER_PROPOSED = 'counter_proposed',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
}

export interface Trade {
  id: string;
  initiatorId: string;
  receiverId: string;
  status: TradeStatus;
  message: string | null;
  matchScore: number | null;
  initiatorConfirmed: boolean;
  receiverConfirmed: boolean;
  expiresAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TradeItem {
  id: string;
  tradeId: string;
  userCardId: string;
  fromUserId: string;
  toUserId: string;
  valueCents: number;
  createdAt: string;
}

export interface TradeProposal {
  trade: Trade;
  offeredItems: TradeItem[];
  requestedItems: TradeItem[];
  valueDifferenceCents: number;
  isFair: boolean;
}

export interface MatchResult {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  matchScore: number;
  theyHave: { cardId: string; cardName: string; condition: string }[];
  youHave: { cardId: string; cardName: string; condition: string }[];
  potentialTrades: number;
  distance: number | null;
  rating: number;
}
