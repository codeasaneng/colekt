export enum SubscriptionTier {
  FREE = 'free',
  PREMIUM = 'premium',
}

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  country: string | null;
  preferredLanguage: 'en' | 'pt';
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt: string | null;
  role: UserRole;
  rating: number;
  totalRatings: number;
  totalTrades: number;
  totalSales: number;
  totalPurchases: number;
  isVerified: boolean;
  lastActiveAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  country: string | null;
  rating: number;
  totalRatings: number;
  totalTrades: number;
  isVerified: boolean;
  lastActiveAt: string;
  createdAt: string;
}

export interface UserSettings {
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  tradeNotifications: boolean;
  priceAlertNotifications: boolean;
  matchNotifications: boolean;
  marketplaceNotifications: boolean;
  profileVisibility: 'public' | 'private';
  collectionVisibility: 'public' | 'friends' | 'private';
  currency: string;
  theme: 'dark' | 'light' | 'system';
}
