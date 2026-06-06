"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase/client";
import { useAuth } from "./useAuth";

export function useMarketplace() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchListings = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("listings")
        .select(`
          *,
          user_cards (*, cards (*, card_sets (*))),
          profiles:seller_id (username, avatar_url)
        `)
        .eq("status", "active")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setListings(data || []);
    } catch (err: any) {
      console.warn("Supabase fetch failed:", err.message);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const createListing = async (userCardId: string, priceCents: number, condition: string) => {
    try {
      if (!user) throw new Error("User not logged in");
      
      const { data: userCard } = await supabase
        .from("user_cards")
        .select("*, cards(name)")
        .eq("id", userCardId)
        .single();
        
      if (!userCard) throw new Error("Card not found");
      
      const { data, error } = await supabase
        .from("listings")
        .insert({
          seller_id: user.id,
          user_card_id: userCard.id,
          title: userCard.cards?.name || "Card Listing",
          price_cents: priceCents,
          condition: condition,
          status: 'active',
          currency: 'EUR'
        })
        .select(`
          *,
          user_cards (*, cards (*, card_sets (*))),
          profiles:seller_id (username, avatar_url)
        `)
        .single();
        
      if (error) throw error;
      if (data) setListings((prev) => [data, ...prev]);
      return data;
    } catch (err: any) {
      console.error("Failed to create listing:", err);
      throw err;
    }
  };

  return { listings, isLoading, error, createListing, refresh: fetchListings };
}
