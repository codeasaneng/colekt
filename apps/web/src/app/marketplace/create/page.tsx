"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useCollection, useMarketplace } from "@colekt/shared";
import { ArrowLeft, ShieldCheck, Package, Loader2, Check } from "lucide-react";
import Link from "next/link";

const CONDITIONS = [
  { value: "near_mint", label: "Near Mint" },
  { value: "excellent", label: "Excellent" },
  { value: "good", label: "Good" },
  { value: "played", label: "Played" },
  { value: "poor", label: "Poor" },
];

export default function CreateListingPage() {
  const router = useRouter();
  const { cards, isLoading: cardsLoading } = useCollection();
  const { createListing } = useMarketplace();

  const [selectedCardId, setSelectedCardId] = useState("");
  const [condition, setCondition] = useState("near_mint");
  const [price, setPrice] = useState("");
  const [search, setSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const filtered = cards.filter(uc =>
    (uc.cards?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const selectedCard = cards.find(uc => uc.id === selectedCardId);

  const handleSubmit = async () => {
    if (!selectedCardId) { setError("Please select a card from your collection."); return; }
    if (!price || isNaN(Number(price)) || Number(price) <= 0) { setError("Please enter a valid price."); return; }
    setError("");
    setIsSubmitting(true);
    try {
      await createListing(selectedCardId, Math.round(parseFloat(price) * 100), condition);
      setSuccess(true);
      setTimeout(() => router.push("/marketplace"), 1500);
    } catch (e: any) {
      setError(e.message || "Failed to create listing.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-status-success/10 flex items-center justify-center mb-4">
          <Check className="h-8 w-8 text-status-success" />
        </div>
        <h2 className="text-xl font-bold text-text-primary mb-1">Listing Published!</h2>
        <p className="text-text-secondary text-sm">Redirecting to marketplace...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/marketplace" className="mb-4 -ml-1 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Marketplace
        </Link>
        <h1 className="text-2xl font-display font-bold text-text-primary">Create Listing</h1>
        <p className="text-sm text-text-secondary mt-0.5">List a card from your collection for sale.</p>
      </div>

      {/* Step 1 — Pick card */}
      <div className="bg-surface border border-border rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-text-primary flex items-center gap-2">
          <Package className="h-4 w-4 text-primary" /> Select Card
        </h2>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search your collection..."
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-text-primary text-sm focus:outline-none focus:border-primary"
        />
        {cardsLoading ? (
          <div className="flex items-center justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-text-tertiary text-center py-4">
            {cards.length === 0 ? "No cards in your collection yet." : "No cards match your search."}
          </p>
        ) : (
          <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
            {filtered.map(uc => (
              <button
                key={uc.id}
                onClick={() => { setSelectedCardId(uc.id); setSearch(uc.cards?.name || ""); }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${selectedCardId === uc.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/40 hover:bg-surfaceHover"}`}
              >
                <img
                  src={uc.cards?.image_url || `https://placehold.co/40x56/8B5CF6/FFFFFF?text=${encodeURIComponent(uc.cards?.name?.[0] || "?")}`}
                  className="w-10 h-14 object-cover rounded"
                  alt={uc.cards?.name}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-text-primary text-sm truncate">{uc.cards?.name}</p>
                  <p className="text-xs text-text-secondary">{uc.cards?.card_sets?.name}</p>
                  <p className="text-xs text-text-tertiary capitalize mt-0.5">{uc.condition?.replace(/_/g, " ")}</p>
                </div>
                {selectedCardId === uc.id && <Check className="h-4 w-4 text-primary shrink-0" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Step 2 — Condition & Price */}
      <div className="bg-surface border border-border rounded-2xl p-6 space-y-5">
        <h2 className="font-semibold text-text-primary">Details & Pricing</h2>

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">Condition</label>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map(c => (
              <button
                key={c.value}
                onClick={() => setCondition(c.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${condition === c.value ? "bg-primary text-white border-primary" : "border-border text-text-secondary hover:border-primary/40"}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">Price (EUR)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary text-sm font-medium">€</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="0.00"
              className="w-full pl-7 pr-4 py-2.5 rounded-xl border border-border bg-background text-text-primary text-sm focus:outline-none focus:border-primary"
            />
          </div>
          {selectedCard?.cards?.average_price_cents && (
            <p className="mt-1.5 text-xs text-text-tertiary">
              Market average: <span className="text-primary font-medium">€{(selectedCard.cards.average_price_cents / 100).toFixed(2)}</span>
            </p>
          )}
        </div>

        {/* AI Certification Banner */}
        <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <ShieldCheck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-text-primary">Colekt AI Certification</p>
            <p className="text-xs text-text-secondary mt-0.5">Condition is automatically verified based on your scan photos, increasing buyer trust.</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-status-error/10 border border-status-error/20 text-status-error text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-3">
        <Link href="/marketplace" className="px-5 py-2.5 rounded-xl border border-border text-sm font-medium text-text-primary hover:bg-surfaceHover transition-colors">
          Cancel
        </Link>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors disabled:opacity-50"
        >
          {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Publishing...</> : "Publish Listing"}
        </button>
      </div>
    </div>
  );
}
