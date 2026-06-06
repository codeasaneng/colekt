"use client";

import { useState } from "react";
import { useWants } from "@colekt/shared";
import { formatPrice } from "@colekt/shared";
import { Search, HeartOff, Bell, Plus, Loader2, Heart, X } from "lucide-react";
import { Button, Badge } from "@colekt/ui";

const PRIORITY_VARIANT: Record<string, "error" | "warning" | "outline" | "success"> = {
  critical: "error",
  high: "warning",
  medium: "outline",
  low: "outline",
};

function AddWantModal({ onAdd, onClose }: { onAdd: (v: any) => Promise<void>; onClose: () => void }) {
  const [cardName, setCardName] = useState("");
  const [setName, setSetName] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "critical">("medium");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!cardName.trim()) return;
    setSaving(true);
    try {
      await onAdd({
        cardName: cardName.trim(),
        setName: setName.trim() || undefined,
        maxPriceCents: maxPrice ? Math.round(parseFloat(maxPrice) * 100) : undefined,
        priority,
      });
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)" }}>
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: 28, width: "100%", maxWidth: 440 }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-text-primary">Add to Want List</h2>
          <button onClick={onClose} className="text-text-tertiary hover:text-text-primary"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Card Name *</label>
            <input value={cardName} onChange={e => setCardName(e.target.value)} placeholder="e.g. Charizard" className="w-full px-3 py-2 rounded-lg border border-border bg-background text-text-primary text-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Set (optional)</label>
            <input value={setName} onChange={e => setSetName(e.target.value)} placeholder="e.g. Base Set" className="w-full px-3 py-2 rounded-lg border border-border bg-background text-text-primary text-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Max Price (€, optional)</label>
            <input type="number" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="350" className="w-full px-3 py-2 rounded-lg border border-border bg-background text-text-primary text-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Priority</label>
            <div className="flex gap-2">
              {(["low", "medium", "high", "critical"] as const).map(p => (
                <button key={p} onClick={() => setPriority(p)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-colors ${priority === p ? "bg-primary text-white border-primary" : "border-border text-text-secondary hover:border-primary"}`}>{p}</button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button onClick={handleSubmit} isLoading={saving} className="flex-1">Add to List</Button>
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
        </div>
      </div>
    </div>
  );
}

export default function WantsPage() {
  const { wants, isLoading, addWant, removeWant } = useWants();
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const filtered = wants.filter(w =>
    ((w.cards?.name || w.card_name_fallback || "")).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {showModal && <AddWantModal onAdd={addWant} onClose={() => setShowModal(false)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-text-primary">Want List</h1>
          <p className="text-sm text-text-secondary mt-0.5">Cards you're looking to buy or trade for.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors">
          <Plus className="h-4 w-4" /> Add Want
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your want list..." className="w-full pl-9 pr-4 h-10 rounded-lg bg-surface border border-border text-sm text-text-primary focus:outline-none focus:border-primary" />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Heart className="h-12 w-12 text-text-tertiary mb-4" />
          <h3 className="font-semibold text-text-primary mb-1">{search ? "No results" : "Your want list is empty"}</h3>
          <p className="text-sm text-text-secondary max-w-xs">{search ? "Try a different search." : "Add cards you're looking for to get matched with other collectors."}</p>
          {!search && <button onClick={() => setShowModal(true)} className="mt-4 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors">Add Your First Want</button>}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(want => {
            const name = want.cards?.name || want.card_name_fallback || "Unknown Card";
            const set = want.cards?.card_sets?.name || want.set_name_fallback;
            const price = want.max_price_cents;
            const prio = want.priority || "medium";
            return (
              <div key={want.id} className="flex items-center gap-4 p-4 bg-surface border border-border rounded-xl hover:border-primary/50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-text-primary">{name}</span>
                    <Badge variant={PRIORITY_VARIANT[prio]}>{prio.toUpperCase()}</Badge>
                  </div>
                  {set && <p className="text-sm text-text-secondary mt-0.5">{set}</p>}
                </div>
                <div className="text-sm text-text-secondary shrink-0">
                  {price ? <span className="font-semibold text-primary">≤ {formatPrice(price)}</span> : <span className="text-text-tertiary">Any price</span>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="ghost" size="sm">
                    <Bell className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeWant(want.id)} className="text-status-error hover:bg-status-error/10 hover:text-status-error">
                    <HeartOff className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
