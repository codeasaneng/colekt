"use client";

import { useState } from "react";
import { useMatches, useTrades, useCollection, formatPrice } from "@colekt/shared";
import { ArrowRightLeft, Star, Loader2, Sparkles, HeartHandshake, X, Check, MessageSquare } from "lucide-react";
import Link from "next/link";

function ProposeTradeModal({ match, onClose }: { match: any; onClose: () => void }) {
  const { proposeTrade } = useTrades();
  const { cards } = useCollection();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const handlePropose = async () => {
    setLoading(true); setErr("");
    try {
      await proposeTrade({
        receiverId: match.userId,
        offeredCardIds: [match.youHave.userCardId],
        requestedCardIds: [match.theyHave.userCardId],
        message: message || undefined,
      });
      setDone(true);
      setTimeout(onClose, 2000);
    } catch (e: any) {
      setErr(e.message || "Failed to propose trade.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md space-y-5">
        {done ? (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-status-success/10 flex items-center justify-center mx-auto mb-4">
              <Check className="h-7 w-7 text-status-success" />
            </div>
            <p className="font-bold text-text-primary text-lg">Trade Proposed!</p>
            <p className="text-sm text-text-secondary mt-1">They will be notified. Check Trades for updates.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-text-primary text-lg">Propose Trade</h2>
              <button onClick={onClose} className="text-text-tertiary hover:text-text-primary">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Trade preview */}
            <div className="flex items-center gap-3">
              <div className="flex-1 p-3 bg-surfaceHover rounded-xl text-center">
                <p className="text-[10px] text-text-tertiary uppercase font-bold mb-1">You Offer</p>
                <p className="font-semibold text-text-primary text-sm">{match.youHave.cardName}</p>
                <p className="text-xs text-primary font-bold mt-1">{formatPrice(match.youHave.valueCents)}</p>
              </div>
              <ArrowRightLeft className="h-5 w-5 text-text-tertiary shrink-0" />
              <div className="flex-1 p-3 bg-surfaceHover rounded-xl text-center">
                <p className="text-[10px] text-text-tertiary uppercase font-bold mb-1">You Receive</p>
                <p className="font-semibold text-text-primary text-sm">{match.theyHave.cardName}</p>
                <p className="text-xs text-primary font-bold mt-1">{formatPrice(match.theyHave.valueCents)}</p>
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Message (optional)</label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Hi! I'm interested in trading..."
                rows={3}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-text-primary text-sm focus:outline-none focus:border-primary resize-none"
              />
            </div>

            {err && <p className="text-sm text-status-error">{err}</p>}

            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-text-primary hover:bg-surfaceHover transition-colors">
                Cancel
              </button>
              <button onClick={handlePropose} disabled={loading} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primaryHover transition-colors disabled:opacity-50">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <HeartHandshake className="h-4 w-4" />}
                {loading ? "Sending..." : "Propose Trade"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function MatchesPage() {
  const { matches, isLoading } = useMatches();
  const [proposing, setProposing] = useState<any | null>(null);

  return (
    <div className="space-y-6">
      {proposing && <ProposeTradeModal match={proposing} onClose={() => setProposing(null)} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-text-primary">Smart Matches</h1>
          <p className="text-sm text-text-secondary mt-0.5">Users who have what you want and want what you have.</p>
        </div>
        <Link href="/trades" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium text-text-primary hover:bg-surfaceHover transition-colors">
          View Trades
        </Link>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center mb-4 border border-border">
            <Sparkles className="h-7 w-7 text-text-tertiary" />
          </div>
          <h3 className="font-semibold text-text-primary mb-1">No matches found yet</h3>
          <p className="text-sm text-text-secondary max-w-xs mb-4">
            Add cards to your <strong>Want List</strong> and cards to your <strong>Collection</strong> — the algorithm will find bilateral trade opportunities.
          </p>
          <div className="flex gap-3">
            <Link href="/wants" className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors">
              Add Wants
            </Link>
            <Link href="/scan" className="px-4 py-2 rounded-xl border border-border text-sm font-medium text-text-primary hover:bg-surfaceHover transition-colors">
              Scan a Card
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {matches.map((match, i) => (
            <div key={i} className="bg-surface border border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-colors">
              <div className="flex items-center justify-between p-4 border-b border-border bg-surfaceHover/40">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                    {(match.userEmail || "?").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-text-primary text-sm">{match.userEmail}</div>
                    <div className="flex items-center text-xs text-text-tertiary gap-1">
                      <Star className="h-3 w-3" /> Collector
                    </div>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold">
                  {match.matchScore}% Match
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex-1 text-center p-3 bg-background rounded-xl border border-border">
                    <p className="text-xs text-text-tertiary mb-1">They Have</p>
                    <p className="font-semibold text-text-primary text-sm">{match.theyHave.cardName}</p>
                    <p className="text-xs text-text-secondary mt-0.5 capitalize">{match.theyHave.condition?.replace(/_/g, " ")}</p>
                    <p className="text-xs font-bold text-primary mt-1">{formatPrice(match.theyHave.valueCents)}</p>
                  </div>
                  <ArrowRightLeft className="h-5 w-5 text-text-tertiary shrink-0" />
                  <div className="flex-1 text-center p-3 bg-background rounded-xl border border-border">
                    <p className="text-xs text-text-tertiary mb-1">You Have</p>
                    <p className="font-semibold text-text-primary text-sm">{match.youHave.cardName}</p>
                    <p className="text-xs text-text-secondary mt-0.5 capitalize">{match.youHave.condition?.replace(/_/g, " ")}</p>
                    <p className="text-xs font-bold text-primary mt-1">{formatPrice(match.youHave.valueCents)}</p>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setProposing(match)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primaryHover transition-colors"
                  >
                    <HeartHandshake className="h-4 w-4" /> Propose Trade
                  </button>
                  <button className="px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-text-primary hover:bg-surfaceHover transition-colors">
                    <MessageSquare className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
