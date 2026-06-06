"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase/client";
import { useAuth } from "./useAuth";

export interface Match {
  userId: string;
  userEmail: string;
  matchScore: number;
  // what the OTHER user has that I want
  theyHave: { userCardId: string; cardName: string; condition: string; valueCents: number };
  // what I have that the OTHER user wants
  youHave: { userCardId: string; cardName: string; condition: string; valueCents: number };
}

export function useMatches() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const findMatches = useCallback(async () => {
    if (!user) { setMatches([]); setIsLoading(false); return; }
    setIsLoading(true);
    try {
      // 1. My want list (card names I want)
      const { data: myWantsRaw } = await supabase
        .from("want_list")
        .select("card_name_fallback, cards:card_id(name)")
        .eq("user_id", user.id);
      const myWants = (myWantsRaw || []) as any[];

      const myWantNames = (myWants || []).map(
        (w: any) => (w.cards?.name || w.card_name_fallback || "").toLowerCase()
      ).filter(Boolean);

      // 2. My collection (what I have)
      const { data: myCardsRaw } = await supabase
        .from("user_cards")
        .select("id, condition, cards:card_id(id, name, average_price_cents)")
        .eq("user_id", user.id);
      const myCards = (myCardsRaw || []) as any[];

      const myCardNames = (myCards || []).map(
        (uc: any) => (uc.cards?.name || "").toLowerCase()
      ).filter(Boolean);

      if (myWantNames.length === 0 || myCardNames.length === 0) {
        setMatches([]);
        setIsLoading(false);
        return;
      }

      // 3. Other users' cards (fetch all, filter in JS — avoids unsupported .in on joined column)
      const { data: theirCardsRaw } = await supabase
        .from("user_cards")
        .select("id, user_id, condition, cards:card_id(id, name, average_price_cents)")
        .neq("user_id", user.id)
        .limit(500);
      const theirCards = (theirCardsRaw || []) as any[];

      // 4. Other users' want lists (their wants ∩ my collection)
      const { data: theirWantsRaw } = await supabase
        .from("want_list")
        .select("user_id, card_name_fallback, cards:card_id(name)")
        .neq("user_id", user.id);
      const theirWants = (theirWantsRaw || []) as any[];

      // 5. Cross-match
      const matchMap = new Map<string, Match>();

      for (const theirCard of (theirCards || [])) {
        const theirCardName = (theirCard.cards?.name || "").toLowerCase();
        if (!myWantNames.includes(theirCardName)) continue;

        const theirUserId = theirCard.user_id;

        // Check if this user wants something I have
        const theirWant = (theirWants || []).find((w: any) => {
          const wantName = (w.cards?.name || w.card_name_fallback || "").toLowerCase();
          return w.user_id === theirUserId && myCardNames.includes(wantName);
        });
        if (!theirWant) continue;

        // Find what I have that they want
        const myMatchCard = (myCards || []).find((uc: any) => {
          const wantName = (theirWant.cards?.name || theirWant.card_name_fallback || "").toLowerCase();
          return (uc.cards?.name || "").toLowerCase() === wantName;
        });
        if (!myMatchCard) continue;

        const theyValue = theirCard.cards?.average_price_cents || 0;
        const meValue = myMatchCard.cards?.average_price_cents || 0;
        const maxV = Math.max(theyValue, meValue, 1);
        const valueDiff = Math.abs(theyValue - meValue) / maxV;
        const matchScore = Math.round((1 - valueDiff * 0.5) * 100);

        if (!matchMap.has(theirUserId) || matchMap.get(theirUserId)!.matchScore < matchScore) {
          matchMap.set(theirUserId, {
            userId: theirUserId,
            userEmail: theirUserId, // will be resolved separately if needed
            matchScore,
            theyHave: {
              userCardId: theirCard.id,
              cardName: theirCard.cards?.name || "",
              condition: theirCard.condition || "unknown",
              valueCents: theyValue,
            },
            youHave: {
              userCardId: myMatchCard.id,
              cardName: myMatchCard.cards?.name || "",
              condition: myMatchCard.condition || "unknown",
              valueCents: meValue,
            },
          });
        }
      }

      setMatches(Array.from(matchMap.values()).sort((a, b) => b.matchScore - a.matchScore));
    } catch (err: any) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { findMatches(); }, [findMatches]);

  return { matches, isLoading, error, refresh: findMatches };
}
