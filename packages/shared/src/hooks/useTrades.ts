"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase/client";
import { useAuth } from "./useAuth";

export function useTrades() {
  const { user } = useAuth();
  const [trades, setTrades] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTrades = useCallback(async () => {
    if (!user) { setTrades([]); setIsLoading(false); return; }
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("trades")
        .select(`
          *,
          initiator:initiator_id(id, email, raw_user_meta_data),
          receiver:receiver_id(id, email, raw_user_meta_data),
          trade_items(
            *,
            user_cards(*, cards(*, card_sets(*)))
          )
        `)
        .or(`initiator_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      setTrades(data || []);
    } catch (err: any) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchTrades(); }, [fetchTrades]);

  const proposeTrade = async (params: {
    receiverId: string;
    offeredCardIds: string[];   // user_card ids the initiator offers
    requestedCardIds: string[]; // user_card ids the initiator wants
    message?: string;
  }) => {
    if (!user) throw new Error("Not logged in");
    const { receiverId, offeredCardIds, requestedCardIds, message } = params;

    const { data: trade, error: tradeError } = await supabase
      .from("trades")
      .insert({
        initiator_id: user.id,
        receiver_id: receiverId,
        status: "pending",
        message: message ?? null,
      })
      .select()
      .single();
    if (tradeError) throw tradeError;

    const items = [
      ...offeredCardIds.map((id) => ({ trade_id: trade.id, user_card_id: id, direction: "offered", owner_id: user.id })),
      ...requestedCardIds.map((id) => ({ trade_id: trade.id, user_card_id: id, direction: "requested", owner_id: receiverId })),
    ];
    const { error: itemsError } = await supabase.from("trade_items").insert(items);
    if (itemsError) throw itemsError;

    await fetchTrades();
    return trade;
  };

  const respondTrade = async (tradeId: string, action: "accepted" | "declined") => {
    const { data, error } = await supabase
      .from("trades")
      .update({ status: action, updated_at: new Date().toISOString() })
      .eq("id", tradeId)
      .select()
      .single();
    if (error) throw error;
    setTrades((prev) => prev.map((t) => (t.id === tradeId ? { ...t, status: action } : t)));
    return data;
  };

  const cancelTrade = async (tradeId: string) => {
    const { error } = await supabase.from("trades").update({ status: "cancelled" }).eq("id", tradeId);
    if (error) throw error;
    setTrades((prev) => prev.filter((t) => t.id !== tradeId));
  };

  return { trades, isLoading, error, proposeTrade, respondTrade, cancelTrade, refresh: fetchTrades };
}
