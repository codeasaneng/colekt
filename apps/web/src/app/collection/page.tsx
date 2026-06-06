"use client";

import { useCollection, formatPrice } from "@colekt/shared";
import { Loader2, Search, Filter } from "lucide-react";
import { Button } from "@colekt/ui";

export default function CollectionPage() {
  const { cards, isLoading } = useCollection();

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-primary">My Collection</h1>
          <p className="text-text-secondary">You have {cards?.length || 0} cards in your portfolio.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
            <input 
              type="text" 
              placeholder="Search cards..." 
              className="pl-9 pr-4 h-10 rounded-lg bg-surface border border-border text-sm focus:outline-none focus:border-primary transition-colors w-64"
            />
          </div>
          <Button variant="outline" className="h-10 px-3">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {cards && cards.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {cards.map((uc, i) => (
            <div key={i} className="group relative bg-surface border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-colors">
              <div className="aspect-[2.5/3.5] w-full bg-surfaceHover relative">
                <img 
                  src={uc.cards?.image_url || `https://via.placeholder.com/300x420/8B5CF6/FFFFFF?text=${uc.cards?.name}`}
                  alt={uc.cards?.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded text-[10px] font-bold text-white uppercase tracking-wider">
                  {uc.condition.replace('_', ' ')}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-text-primary truncate">{uc.cards?.name}</h3>
                <p className="text-xs text-text-secondary truncate mt-0.5">{uc.cards?.card_sets?.name}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-primary">{formatPrice(uc.cards?.average_price_cents || 0)}</span>
                  <span className="text-xs text-text-tertiary bg-surfaceHover px-2 py-1 rounded-md">{uc.cards?.rarity}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border rounded-xl bg-surface/50">
          <div className="w-16 h-16 rounded-full bg-surfaceHover flex items-center justify-center mb-4">
            <span className="text-2xl">🎴</span>
          </div>
          <h3 className="text-xl font-bold text-text-primary mb-2">Your collection is empty</h3>
          <p className="text-text-secondary max-w-md">
            Open the Colekt mobile app and use the AI Scanner to start adding cards to your portfolio.
          </p>
        </div>
      )}
    </div>
  );
}
