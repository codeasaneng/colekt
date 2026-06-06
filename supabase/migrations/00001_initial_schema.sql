-- =============================================================
-- COLEKT - Initial Database Schema
-- =============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TYPE subscription_tier AS ENUM ('free', 'premium');
CREATE TYPE user_role AS ENUM ('user', 'admin', 'moderator');
CREATE TYPE card_category AS ENUM ('pokemon', 'magic', 'one_piece', 'panini', 'lorcana', 'yugioh', 'funko', 'lego');
CREATE TYPE card_condition AS ENUM ('near_mint', 'excellent', 'good', 'played', 'poor');
CREATE TYPE card_rarity AS ENUM ('common', 'uncommon', 'rare', 'ultra_rare', 'secret_rare', 'mythic', 'legendary', 'promo', 'special');
CREATE TYPE card_language AS ENUM ('en', 'pt', 'es', 'fr', 'de', 'it', 'ja', 'ko', 'zh');
CREATE TYPE trade_status AS ENUM ('proposed', 'counter_proposed', 'accepted', 'declined', 'cancelled', 'completed', 'expired');
CREATE TYPE listing_status AS ENUM ('draft', 'active', 'sold', 'reserved', 'cancelled', 'expired');
CREATE TYPE listing_type AS ENUM ('sale', 'auction');
CREATE TYPE shipping_type AS ENUM ('standard', 'tracked', 'express', 'pickup');
CREATE TYPE promotion_tier AS ENUM ('none', 'basic', 'premium');
CREATE TYPE notification_type AS ENUM ('trade_proposed', 'trade_accepted', 'trade_declined', 'trade_completed', 'match_found', 'listing_sold', 'listing_favorited', 'price_alert', 'message_received', 'system');
CREATE TYPE order_status AS ENUM ('pending', 'paid', 'shipped', 'delivered', 'disputed', 'refunded');
CREATE TYPE want_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE added_via AS ENUM ('manual', 'scan', 'import');

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  location TEXT,
  country TEXT,
  preferred_language TEXT DEFAULT 'en' CHECK (preferred_language IN ('en', 'pt')),
  subscription_tier subscription_tier DEFAULT 'free',
  subscription_expires_at TIMESTAMPTZ,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  role user_role DEFAULT 'user',
  rating DECIMAL(3,2) DEFAULT 0.00,
  total_ratings INT DEFAULT 0,
  total_trades INT DEFAULT 0,
  total_sales INT DEFAULT 0,
  total_purchases INT DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_country ON profiles(country);

CREATE TABLE card_sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category card_category NOT NULL,
  name TEXT NOT NULL,
  localized_names JSONB DEFAULT '{}',
  code TEXT NOT NULL,
  release_date DATE,
  total_cards INT DEFAULT 0,
  image_url TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(category, code)
);

CREATE INDEX idx_card_sets_category ON card_sets(category);

CREATE TABLE cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id TEXT,
  category card_category NOT NULL,
  set_id UUID NOT NULL REFERENCES card_sets(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  localized_names JSONB DEFAULT '{}',
  number TEXT,
  rarity card_rarity NOT NULL DEFAULT 'common',
  image_url TEXT,
  thumbnail_url TEXT,
  description TEXT,
  artist TEXT,
  language card_language DEFAULT 'en',
  release_date DATE,
  average_price_cents INT,
  lowest_price_cents INT,
  highest_price_cents INT,
  last_price_update_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_cards_category ON cards(category);
CREATE INDEX idx_cards_set_id ON cards(set_id);
CREATE INDEX idx_cards_rarity ON cards(rarity);
CREATE INDEX idx_cards_name_trgm ON cards USING gin(name gin_trgm_ops);
CREATE INDEX idx_cards_external_id ON cards(external_id) WHERE external_id IS NOT NULL;

CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  category card_category NOT NULL,
  cover_image_url TEXT,
  is_public BOOLEAN DEFAULT TRUE,
  total_cards INT DEFAULT 0,
  unique_cards INT DEFAULT 0,
  total_value_cents BIGINT DEFAULT 0,
  completion_percentage DECIMAL(5,2) DEFAULT 0.00,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_collections_user_id ON collections(user_id);
CREATE INDEX idx_collections_category ON collections(category);

CREATE TABLE user_cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  condition card_condition DEFAULT 'good',
  quantity INT DEFAULT 1 CHECK (quantity > 0),
  is_for_trade BOOLEAN DEFAULT FALSE,
  is_for_sale BOOLEAN DEFAULT FALSE,
  purchase_price_cents INT,
  current_value_cents INT,
  notes TEXT,
  custom_image_url TEXT,
  ai_graded_condition card_condition,
  ai_grade_confidence DECIMAL(5,4),
  added_via added_via DEFAULT 'manual',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_cards_user_id ON user_cards(user_id);
CREATE INDEX idx_user_cards_collection_id ON user_cards(collection_id);
CREATE INDEX idx_user_cards_card_id ON user_cards(card_id);

CREATE TABLE want_list (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  max_price_cents INT,
  priority want_priority DEFAULT 'medium',
  notes TEXT,
  price_alert_enabled BOOLEAN DEFAULT FALSE,
  price_alert_threshold_cents INT,
  is_auto_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, card_id)
);

CREATE INDEX idx_want_list_user_id ON want_list(user_id);
CREATE INDEX idx_want_list_card_id ON want_list(card_id);

CREATE TABLE trades (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  initiator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status trade_status DEFAULT 'proposed',
  message TEXT,
  match_score INT,
  initiator_confirmed BOOLEAN DEFAULT FALSE,
  receiver_confirmed BOOLEAN DEFAULT FALSE,
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (initiator_id != receiver_id)
);

CREATE INDEX idx_trades_initiator ON trades(initiator_id);
CREATE INDEX idx_trades_receiver ON trades(receiver_id);
CREATE INDEX idx_trades_status ON trades(status);

CREATE TABLE trade_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trade_id UUID NOT NULL REFERENCES trades(id) ON DELETE CASCADE,
  user_card_id UUID NOT NULL REFERENCES user_cards(id) ON DELETE CASCADE,
  from_user_id UUID NOT NULL REFERENCES profiles(id),
  to_user_id UUID NOT NULL REFERENCES profiles(id),
  value_cents INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_trade_items_trade_id ON trade_items(trade_id);

CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user_card_id UUID REFERENCES user_cards(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  price_cents INT NOT NULL CHECK (price_cents > 0),
  currency TEXT DEFAULT 'EUR',
  condition card_condition NOT NULL,
  status listing_status DEFAULT 'draft',
  type listing_type DEFAULT 'sale',
  shipping_type shipping_type DEFAULT 'standard',
  shipping_cost_cents INT DEFAULT 0,
  ships_from TEXT,
  ships_to TEXT[] DEFAULT ARRAY['PT', 'ES', 'FR', 'DE'],
  promotion_tier promotion_tier DEFAULT 'none',
  promotion_expires_at TIMESTAMPTZ,
  view_count INT DEFAULT 0,
  favorite_count INT DEFAULT 0,
  auction_ends_at TIMESTAMPTZ,
  auction_min_bid_cents INT,
  auction_current_bid_cents INT,
  auction_bid_count INT DEFAULT 0,
  sold_at TIMESTAMPTZ,
  buyer_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_listings_seller ON listings(seller_id);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_price ON listings(price_cents);
CREATE INDEX idx_listings_title_trgm ON listings USING gin(title gin_trgm_ops);

CREATE TABLE listing_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_listing_images_listing ON listing_images(listing_id);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID NOT NULL REFERENCES listings(id),
  buyer_id UUID NOT NULL REFERENCES profiles(id),
  seller_id UUID NOT NULL REFERENCES profiles(id),
  price_cents INT NOT NULL,
  shipping_cost_cents INT DEFAULT 0,
  commission_cents INT DEFAULT 0,
  total_cents INT NOT NULL,
  currency TEXT DEFAULT 'EUR',
  stripe_payment_intent_id TEXT,
  status order_status DEFAULT 'pending',
  tracking_number TEXT,
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_buyer ON orders(buyer_id);
CREATE INDEX idx_orders_seller ON orders(seller_id);
CREATE INDEX idx_orders_status ON orders(status);

CREATE TABLE price_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  card_id UUID NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  price_cents INT NOT NULL,
  source TEXT NOT NULL,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_price_history_card ON price_history(card_id);
CREATE INDEX idx_price_history_date ON price_history(recorded_at DESC);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  data JSONB,
  image_url TEXT,
  action_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);

CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  participant_ids UUID[] NOT NULL,
  trade_id UUID REFERENCES trades(id),
  listing_id UUID REFERENCES listings(id),
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversations_participants ON conversations USING gin(participant_ids);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id),
  content TEXT NOT NULL,
  image_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  trade_id UUID REFERENCES trades(id),
  order_id UUID REFERENCES orders(id),
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (reviewer_id != reviewee_id)
);

CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id);

CREATE TABLE listing_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);

CREATE TABLE price_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  target_price_cents INT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('above', 'below')),
  is_triggered BOOLEAN DEFAULT FALSE,
  triggered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_price_alerts_user ON price_alerts(user_id);
CREATE INDEX idx_price_alerts_untriggered ON price_alerts(card_id) WHERE is_triggered = FALSE;

CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_card_sets_updated_at BEFORE UPDATE ON card_sets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_cards_updated_at BEFORE UPDATE ON cards FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_collections_updated_at BEFORE UPDATE ON collections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_user_cards_updated_at BEFORE UPDATE ON user_cards FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_want_list_updated_at BEFORE UPDATE ON want_list FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_trades_updated_at BEFORE UPDATE ON trades FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_listings_updated_at BEFORE UPDATE ON listings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER set_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE want_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE trade_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE listing_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Card sets are viewable by everyone" ON card_sets FOR SELECT USING (true);
CREATE POLICY "Cards are viewable by everyone" ON cards FOR SELECT USING (true);

CREATE POLICY "Users can manage own collections" ON collections FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public collections viewable" ON collections FOR SELECT USING (is_public = true);

CREATE POLICY "Users can manage own cards" ON user_cards FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Cards in public collections viewable" ON user_cards FOR SELECT USING (
  EXISTS (SELECT 1 FROM collections WHERE collections.id = user_cards.collection_id AND collections.is_public = true)
);

CREATE POLICY "Users can manage own want list" ON want_list FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Want list viewable for matching" ON want_list FOR SELECT USING (true);

CREATE POLICY "Trade participants can view" ON trades FOR SELECT USING (auth.uid() IN (initiator_id, receiver_id));
CREATE POLICY "Authenticated users can create trades" ON trades FOR INSERT WITH CHECK (auth.uid() = initiator_id);
CREATE POLICY "Trade participants can update" ON trades FOR UPDATE USING (auth.uid() IN (initiator_id, receiver_id));

CREATE POLICY "Trade item participants can view" ON trade_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM trades WHERE trades.id = trade_items.trade_id AND auth.uid() IN (trades.initiator_id, trades.receiver_id))
);
CREATE POLICY "Trade initiator can insert items" ON trade_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM trades WHERE trades.id = trade_items.trade_id AND auth.uid() = trades.initiator_id)
);

CREATE POLICY "Active listings viewable by everyone" ON listings FOR SELECT USING (status = 'active' OR auth.uid() = seller_id);
CREATE POLICY "Users can manage own listings" ON listings FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Users can update own listings" ON listings FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Users can delete own listings" ON listings FOR DELETE USING (auth.uid() = seller_id);

CREATE POLICY "Listing images viewable" ON listing_images FOR SELECT USING (true);
CREATE POLICY "Listing owner can manage images" ON listing_images FOR ALL USING (
  EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_images.listing_id AND auth.uid() = listings.seller_id)
);

CREATE POLICY "Order participants can view" ON orders FOR SELECT USING (auth.uid() IN (buyer_id, seller_id));
CREATE POLICY "Authenticated users can create orders" ON orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Order participants can update" ON orders FOR UPDATE USING (auth.uid() IN (buyer_id, seller_id));

CREATE POLICY "Price history viewable by everyone" ON price_history FOR SELECT USING (true);

CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Conversation participants can view" ON conversations FOR SELECT USING (auth.uid() = ANY(participant_ids));
CREATE POLICY "Authenticated users can create conversations" ON conversations FOR INSERT WITH CHECK (auth.uid() = ANY(participant_ids));

CREATE POLICY "Message participants can view" ON messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM conversations WHERE conversations.id = messages.conversation_id AND auth.uid() = ANY(conversations.participant_ids))
);
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update own messages" ON messages FOR UPDATE USING (auth.uid() = sender_id);

CREATE POLICY "Reviews viewable by everyone" ON reviews FOR SELECT USING (true);
CREATE POLICY "Users can create reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
CREATE POLICY "Users can update own reviews" ON reviews FOR UPDATE USING (auth.uid() = reviewer_id);

CREATE POLICY "Users can manage own favorites" ON listing_favorites FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own alerts" ON price_alerts FOR ALL USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, username, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    LOWER(SPLIT_PART(NEW.email, '@', 1)) || '_' || SUBSTRING(NEW.id::text, 1, 4),
    COALESCE(NEW.raw_user_meta_data->>'display_name', SPLIT_PART(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE profiles
  SET
    rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE reviewee_id = NEW.reviewee_id),
    total_ratings = (SELECT COUNT(*) FROM reviews WHERE reviewee_id = NEW.reviewee_id)
  WHERE id = NEW.reviewee_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION update_collection_stats()
RETURNS TRIGGER AS $$
DECLARE
  coll_id UUID;
BEGIN
  coll_id := COALESCE(NEW.collection_id, OLD.collection_id);
  
  UPDATE collections
  SET
    total_cards = (SELECT COALESCE(SUM(quantity), 0) FROM user_cards WHERE collection_id = coll_id),
    unique_cards = (SELECT COUNT(DISTINCT card_id) FROM user_cards WHERE collection_id = coll_id),
    total_value_cents = (SELECT COALESCE(SUM(COALESCE(current_value_cents, 0) * quantity), 0) FROM user_cards WHERE collection_id = coll_id)
  WHERE id = coll_id;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
