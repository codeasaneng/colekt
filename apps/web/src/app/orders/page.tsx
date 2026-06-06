"use client";

import { useState } from "react";
import { useOrders, formatPrice } from "@colekt/shared";
import { ShoppingBag, Store, Loader2, Package, ChevronRight, Inbox } from "lucide-react";

type Tab = "purchases" | "sales";

const STATUS_STYLES: Record<string, { label: string; cls: string }> = {
  pending_payment: { label: "Pending Payment", cls: "bg-status-warning/10 text-status-warning" },
  paid:            { label: "Paid", cls: "bg-status-success/10 text-status-success" },
  shipped:         { label: "Shipped", cls: "bg-primary/10 text-primary" },
  delivered:       { label: "Delivered", cls: "bg-status-success/10 text-status-success" },
  cancelled:       { label: "Cancelled", cls: "bg-status-error/10 text-status-error" },
  refunded:        { label: "Refunded", cls: "bg-status-error/10 text-status-error" },
};

function OrderCard({ order, isSale }: { order: any; isSale?: boolean }) {
  const card = order.listing?.user_cards?.cards;
  const cardSet = card?.card_sets?.name;
  const status = STATUS_STYLES[order.status] ?? { label: order.status, cls: "bg-surfaceHover text-text-secondary" };
  const partner = isSale ? order.buyer?.email : order.seller?.email;

  return (
    <div className="flex items-center gap-4 p-4 bg-surface border border-border rounded-xl hover:border-primary/40 transition-colors">
      <div className="w-12 h-16 rounded-lg bg-surfaceHover shrink-0 overflow-hidden">
        <img
          src={card?.image_url || `https://placehold.co/48x64/8B5CF6/FFFFFF?text=${encodeURIComponent(card?.name?.[0] || "?")}`}
          alt={card?.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-text-primary truncate">{card?.name || "Unknown Card"}</p>
        {cardSet && <p className="text-xs text-text-secondary mt-0.5">{cardSet}</p>}
        <p className="text-xs text-text-tertiary mt-1">{isSale ? "Buyer" : "Seller"}: {partner || "—"}</p>
      </div>

      <div className="text-right shrink-0">
        <p className="font-bold text-text-primary">{formatPrice(order.total_cents || 0)}</p>
        <span className={`mt-1 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${status.cls}`}>
          {status.label}
        </span>
        <p className="text-[10px] text-text-tertiary mt-1">{new Date(order.created_at).toLocaleDateString()}</p>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const { purchases, sales, isLoading } = useOrders();
  const [tab, setTab] = useState<Tab>("purchases");

  const list = tab === "purchases" ? purchases : sales;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-text-primary">Orders</h1>
        <p className="text-sm text-text-secondary mt-0.5">Your purchases and sales history.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-surfaceHover rounded-xl w-fit">
        {(["purchases", "sales"] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex items-center gap-2 px-5 py-2 text-sm font-medium rounded-lg capitalize transition-all ${tab === t ? "bg-surface text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"}`}
          >
            {t === "purchases" ? <ShoppingBag className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />}
            {t}
            {(t === "purchases" ? purchases : sales).length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-bold">
                {(t === "purchases" ? purchases : sales).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center mb-4">
            {tab === "purchases" ? <ShoppingBag className="h-7 w-7 text-text-tertiary" /> : <Inbox className="h-7 w-7 text-text-tertiary" />}
          </div>
          <h3 className="font-semibold text-text-primary mb-1">No {tab} yet</h3>
          <p className="text-sm text-text-secondary max-w-xs">
            {tab === "purchases"
              ? "Browse the marketplace and buy cards from other collectors."
              : "List cards from your collection to start selling."}
          </p>
          <a
            href={tab === "purchases" ? "/marketplace" : "/marketplace/create"}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors"
          >
            {tab === "purchases" ? "Browse Marketplace" : "Create Listing"}
            <ChevronRight className="h-4 w-4" />
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map(order => (
            <OrderCard key={order.id} order={order} isSale={tab === "sales"} />
          ))}
        </div>
      )}
    </div>
  );
}
