export enum NotificationType {
  TRADE_PROPOSED = 'trade_proposed',
  TRADE_ACCEPTED = 'trade_accepted',
  TRADE_DECLINED = 'trade_declined',
  TRADE_COMPLETED = 'trade_completed',
  MATCH_FOUND = 'match_found',
  LISTING_SOLD = 'listing_sold',
  LISTING_FAVORITED = 'listing_favorited',
  PRICE_ALERT = 'price_alert',
  MESSAGE_RECEIVED = 'message_received',
  SYSTEM = 'system',
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  imageUrl: string | null;
  actionUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  imageUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  tradeId: string | null;
  listingId: string | null;
  lastMessageAt: string;
  createdAt: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  revieweeId: string;
  tradeId: string | null;
  orderId: string | null;
  rating: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}
