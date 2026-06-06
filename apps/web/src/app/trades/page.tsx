"use client";

import { useState } from "react";
import { useTrades } from "@colekt/shared";
import { formatPrice } from "@colekt/shared";
import { Clock, CheckCircle2, XCircle, ArrowRightLeft, Inbox, Loader2, MessageSquare, HeartHandshake } from "lucide-react";
import Link from "next/link";

type TradeStatus = "pending" | "accepted" | "declined" | "cancelled";
const TABS = ["All", "Pending", "Accepted", "Declined"] as const;
type Tab = typeof TABS[number];

function statusInfo(s: TradeStatus) {
  if (s === "accepted") return { label: "Accepted", icon: <CheckCircle2 className="h-4 w-4 text-status-success" />, cls: "text-status-success bg-status-success/10" };
  if (s === "declined") return { label: "Declined", icon: <XCircle className="h-4 w-4 text-status-error" />, cls: "text-status-error bg-status-error/10" };
  if (s === "cancelled") return { label: "Cancelled", icon: <XCircle className="h-4 w-4 text-text-tertiary" />, cls: "text-text-tertiary bg-surfaceHover" };
  return { label: "Pending", icon: <Clock className="h-4 w-4 text-status-warning" />, cls: "text-status-warning bg-status-warning/10" };
}

export default function TradesPage() {
  const { trades, isLoading, respondTrade } = useTrades();
  const [activeTab, setActiveTab] = useState<Tab>("All");

  const filtered = trades.filter(t => {
    if (activeTab === "All") return true;
    if (activeTab === "Pending") return t.status === "pending";
    if (activeTab === "Accepted") return t.status === "accepted";
    if (activeTab === "Declined") return t.status === "declined";
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-text-primary">Trades</h1>
          <p className="text-sm text-text-secondary mt-0.5">Your trade history and active proposals.</p>
        </div>
        <Link href="/matches" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors">
          <ArrowRightLeft className="h-4 w-4" /> Find Matches
        </Link>
      </div>

      <div className="flex gap-1 p-1 bg-surfaceHover rounded-xl w-fit">
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${activeTab === tab ? "bg-surface text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"}`}>
            {tab}
            {tab !== "All" && trades.filter(t => {
              if (tab === "Pending") return t.status === "pending";
              if (tab === "Accepted") return t.status === "accepted";
              if (tab === "Declined") return t.status === "declined";
              return false;
            }).length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-bold">
                {trades.filter(t => t.status === tab.toLowerCase()).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center mb-4">
            <Inbox className="h-7 w-7 text-text-tertiary" />
          </div>
          <h3 className="font-semibold text-text-primary mb-1">No trades here</h3>
          <p className="text-sm text-text-secondary max-w-xs">Go to Smart Matches to find collectors and propose a trade.</p>
          <Link href="/matches" className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors">
            <HeartHandshake className="h-4 w-4" /> Find a Match
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(trade => {
            const { label, icon, cls } = statusInfo(trade.status as TradeStatus);
            const offered = trade.trade_items?.filter((i: any) => i.direction === "offered") || [];
            const requested = trade.trade_items?.filter((i: any) => i.direction === "requested") || [];
            const isReceiver = trade.receiver_id !== trade.initiator_id; // simplified
            return (
              <div key={trade.id} className="p-5 bg-surface border border-border rounded-2xl hover:border-primary/40 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Status */}
                  <div className="flex items-center gap-2 shrink-0">
                    {icon}
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${cls}`}>{label}</span>
                  </div>

                  {/* Cards */}
                  <div className="flex-1 flex items-center gap-3 flex-wrap">
                    <div className="text-center">
                      <p className="text-xs text-text-tertiary">Offered</p>
                      <p className="text-sm font-medium text-text-primary">
                        {offered.map((i: any) => i.user_cards?.cards?.name || "Card").join(", ") || "—"}
                      </p>
                    </div>
                    <ArrowRightLeft className="h-4 w-4 text-text-tertiary shrink-0" />
                    <div className="text-center">
                      <p className="text-xs text-text-tertiary">Requested</p>
                      <p className="text-sm font-medium text-text-primary">
                        {requested.map((i: any) => i.user_cards?.cards?.name || "Card").join(", ") || "—"}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:ml-auto shrink-0">
                    <span className="text-xs text-text-tertiary">{new Date(trade.updated_at).toLocaleDateString()}</span>
                    {trade.status === "pending" && (
                      <>
                        <button onClick={() => respondTrade(trade.id, "accepted")} className="px-3 py-1.5 rounded-lg bg-status-success/10 text-status-success text-xs font-semibold hover:bg-status-success/20 transition-colors">
                          Accept
                        </button>
                        <button onClick={() => respondTrade(trade.id, "declined")} className="px-3 py-1.5 rounded-lg bg-status-error/10 text-status-error text-xs font-semibold hover:bg-status-error/20 transition-colors">
                          Decline
                        </button>
                      </>
                    )}
                    <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-border text-text-secondary hover:bg-surfaceHover transition-colors">
                      <MessageSquare className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
