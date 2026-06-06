"use client";

import { useState } from "react";
import { useMarketplace, useOrders, useAuth, formatPrice } from "@colekt/shared";
import { Loader2, Search, SlidersHorizontal, User, ShoppingCart, Check, Store } from "lucide-react";
import Link from "next/link";

function BuyModal({ listing, onClose }: { listing: any; onClose: () => void }) {
  const { createOrder } = useOrders();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const card = listing.user_cards?.cards;

  const handleBuy = async () => {
    setLoading(true); setErr("");
    try {
      await createOrder(listing.id, listing.price_cents);
      setDone(true);
      setTimeout(onClose, 2000);
    } catch (e: any) {
      setErr(e.message || "Purchase failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-sm space-y-4">
        {done ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-status-success/10 flex items-center justify-center mx-auto mb-3">
              <Check className="h-6 w-6 text-status-success" />
            </div>
            <p className="font-bold text-text-primary">Order placed!</p>
            <p className="text-sm text-text-secondary mt-1">Check your orders for tracking.</p>
          </div>
        ) : (
          <>
            <h2 className="font-bold text-text-primary text-lg">Confirm Purchase</h2>
            <div className="flex items-center gap-3 p-3 bg-surfaceHover rounded-xl">
              <img
                src={card?.image_url || `https://placehold.co/48x64/8B5CF6/FFFFFF?text=?`}
                className="w-10 h-14 object-cover rounded"
                alt={card?.name}
              />
              <div>
                <p className="font-semibold text-text-primary text-sm">{card?.name}</p>
                <p className="text-xs text-text-secondary">{card?.card_sets?.name}</p>
              </div>
              <p className="ml-auto font-bold text-primary">{formatPrice(listing.price_cents)}</p>
            </div>
            {err && <p className="text-sm text-status-error">{err}</p>}
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-text-primary hover:bg-surfaceHover transition-colors">
                Cancel
              </button>
              <button onClick={handleBuy} disabled={loading} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primaryHover transition-colors disabled:opacity-50">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
                {loading ? "Processing..." : "Confirm"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  const { listings, isLoading } = useMarketplace();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [buying, setBuying] = useState<any | null>(null);

  const filtered = listings.filter(l =>
    (l.user_cards?.cards?.name || l.title || "").toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      {buying && <BuyModal listing={buying} onClose={() => setBuying(null)} />}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-text-primary">Marketplace</h1>
          <p className="text-sm text-text-secondary mt-0.5">Discover cards from collectors worldwide.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              type="text"
              placeholder="Search listings..."
              className="pl-9 pr-4 h-10 rounded-lg bg-surface border border-border text-sm text-text-primary focus:outline-none focus:border-primary transition-colors w-56"
            />
          </div>
          <Link
            href="/marketplace/create"
            className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors"
          >
            <Store className="h-4 w-4" /> Sell a Card
          </Link>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((listing) => {
            const card = listing.user_cards?.cards;
            const seller = listing.profiles;
            const isOwn = listing.seller_id === user?.id;

            return (
              <div key={listing.id} className="flex flex-col bg-surface border border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-colors">
                {/* Seller */}
                <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border bg-surfaceHover/40">
                  <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    {seller?.avatar_url
                      ? <img src={seller.avatar_url} alt="" className="w-full h-full object-cover rounded-full" />
                      : <User className="h-3.5 w-3.5 text-primary" />}
                  </div>
                  <p className="text-xs font-medium text-text-primary truncate">{seller?.username || "Collector"}</p>
                  {isOwn && <span className="ml-auto text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">Your listing</span>}
                </div>

                {/* Card */}
                <div className="p-4 flex gap-3">
                  <div className="w-20 h-28 shrink-0 bg-surfaceHover rounded-xl overflow-hidden">
                    <img
                      src={card?.image_url || `https://placehold.co/80x112/8B5CF6/FFFFFF?text=${encodeURIComponent(card?.name?.[0] || "?")}`}
                      alt={card?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col">
                    <h3 className="font-bold text-text-primary text-sm truncate">{card?.name || listing.title}</h3>
                    <p className="text-xs text-text-secondary truncate mt-0.5">{card?.card_sets?.name}</p>
                    <span className="mt-2 inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-surfaceHover text-text-secondary uppercase tracking-wider w-fit">
                      {listing.condition?.replace(/_/g, " ")}
                    </span>
                    <p className="mt-auto pt-3 text-xl font-bold text-primary">{formatPrice(listing.price_cents)}</p>
                  </div>
                </div>

                {/* Action */}
                <div className="px-4 pb-4">
                  {isOwn ? (
                    <div className="w-full py-2 rounded-xl border border-border text-center text-xs text-text-tertiary">
                      Your listing
                    </div>
                  ) : (
                    <button
                      onClick={() => setBuying(listing)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primaryHover transition-colors"
                    >
                      <ShoppingCart className="h-4 w-4" /> Buy Now
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border rounded-2xl bg-surface/50">
          <span className="text-4xl mb-4">🛍️</span>
          <h3 className="text-lg font-bold text-text-primary mb-2">
            {search ? "No listings found" : "No active listings"}
          </h3>
          <p className="text-text-secondary text-sm max-w-xs mb-4">
            {search ? "Try a different search." : "Be the first to list a card for sale."}
          </p>
          {!search && (
            <Link href="/marketplace/create" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors">
              <Store className="h-4 w-4" /> List a Card
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
