import type { CardCondition } from './card';

export enum ListingStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  SOLD = 'sold',
  RESERVED = 'reserved',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

export enum ListingType {
  SALE = 'sale',
  AUCTION = 'auction',
}

export enum ShippingType {
  STANDARD = 'standard',
  TRACKED = 'tracked',
  EXPRESS = 'express',
  PICKUP = 'pickup',
}

export enum PromotionTier {
  NONE = 'none',
  BASIC = 'basic',
  PREMIUM = 'premium',
}

export interface Listing {
  id: string;
  sellerId: string;
  userCardId: string;
  title: string;
  description: string | null;
  priceCents: number;
  currency: string;
  condition: CardCondition;
  status: ListingStatus;
  type: ListingType;
  shippingType: ShippingType;
  shippingCostCents: number;
  shipsFrom: string;
  shipsTo: string[];
  promotionTier: PromotionTier;
  promotionExpiresAt: string | null;
  viewCount: number;
  favoriteCount: number;
  auctionEndsAt: string | null;
  auctionMinBidCents: number | null;
  auctionCurrentBidCents: number | null;
  auctionBidCount: number;
  soldAt: string | null;
  buyerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ListingImage {
  id: string;
  listingId: string;
  imageUrl: string;
  thumbnailUrl: string;
  sortOrder: number;
  createdAt: string;
}

export interface ListingSearchFilters {
  query?: string;
  category?: string;
  setId?: string;
  condition?: CardCondition[];
  minPriceCents?: number;
  maxPriceCents?: number;
  shipsFrom?: string;
  shipsTo?: string;
  type?: ListingType;
  status?: ListingStatus;
  sortBy?: 'price_asc' | 'price_desc' | 'newest' | 'oldest' | 'popular';
  page?: number;
  limit?: number;
}

export interface Order {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  priceCents: number;
  shippingCostCents: number;
  commissionCents: number;
  totalCents: number;
  currency: string;
  stripePaymentIntentId: string | null;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'disputed' | 'refunded';
  trackingNumber: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
}
