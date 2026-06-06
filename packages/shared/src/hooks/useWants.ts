"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase/client";
import { useAuth } from "./useAuth";

export function useWants() {
  const { user } = useAuth();
  const [wants, setWants] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchWants = useCallback(async () => {
    if (!user) { setWants([]); setIsLoading(false); return; }
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("want_list")
        .select("*, cards(*, card_sets(*))")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setWants(data || []);
    } catch (err: any) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchWants(); }, [fetchWants]);

  const addWant = async (params: {
    cardName: string;
    setName?: string;
    category?: string;
    maxPriceCents?: number;
    priority?: "low" | "medium" | "high" | "critical";
  }) => {
    if (!user) throw new Error("Not logged in");
    const { cardName, setName, category = "pokemon", maxPriceCents, priority = "medium" } = params;

    // Upsert card reference
    let cardId: string | null = null;
    if (setName) {
      const setCode = setName.toLowerCase().replace(/[^a-z0-9]/g, "-").substring(0, 10);
      let { data: cardSet } = await supabase.from("card_sets").select("id").eq("code", setCode).single();
      if (!cardSet) {
        const { data } = await supabase.from("card_sets").insert({ category, name: setName, code: setCode }).select("id").single();
        cardSet = data;
      }
      if (cardSet) {
        let { data: card } = await supabase.from("cards").select("id").eq("name", cardName).eq("set_id", cardSet.id).single();
        if (!card) {
          const { data } = await supabase.from("cards").insert({ category, set_id: cardSet.id, name: cardName, rarity: "common" }).select("id").single();
          card = data;
        }
        cardId = card?.id ?? null;
      }
    }

    const { data, error } = await supabase
      .from("want_list")
      .insert({
        user_id: user.id,
        card_id: cardId,
        card_name_fallback: cardName,
        set_name_fallback: setName,
        max_price_cents: maxPriceCents ?? null,
        priority,
      })
      .select("*, cards(*, card_sets(*))")
      .single();

    if (error) throw error;
    if (data) setWants((prev) => [data, ...prev]);
    return data;
  };

  const removeWant = async (wantId: string) => {
    const { error } = await supabase.from("want_list").delete().eq("id", wantId);
    if (error) throw error;
    setWants((prev) => prev.filter((w) => w.id !== wantId));
  };

  const updateWant = async (wantId: string, updates: { maxPriceCents?: number; priority?: string }) => {
    const { data, error } = await supabase
      .from("want_list")
      .update({ max_price_cents: updates.maxPriceCents, priority: updates.priority })
      .eq("id", wantId)
      .select("*, cards(*, card_sets(*))")
      .single();
    if (error) throw error;
    if (data) setWants((prev) => prev.map((w) => (w.id === wantId ? data : w)));
    return data;
  };

  return { wants, isLoading, error, addWant, removeWant, updateWant, refresh: fetchWants };
}
