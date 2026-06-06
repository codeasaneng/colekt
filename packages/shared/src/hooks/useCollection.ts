"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase/client";
import { useAuth } from "./useAuth";

export function useCollection() {
  const { user } = useAuth();
  const [cards, setCards] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchCollection = useCallback(async () => {
    setIsLoading(true);
    try {
      if (!user) {
        setCards([]);
        return;
      }

      const { data, error } = await supabase
        .from("user_cards")
        .select("*, cards(*, card_sets(*))")
        .eq("user_id", user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCards(data || []);
    } catch (err: any) {
      console.warn("Supabase fetch failed:", err.message);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCollection();
  }, [fetchCollection]);

  // Gets or creates a default collection for the user
  const getDefaultCollection = async (category = "pokemon") => {
    if (!user) throw new Error("Not logged in");
    
    let { data: collection } = await supabase
      .from("collections")
      .select("*")
      .eq("user_id", user.id)
      .limit(1)
      .single();
      
    if (!collection) {
      const { data: newCol, error } = await supabase
        .from("collections")
        .insert({
          user_id: user.id,
          name: "My Collection",
          category,
          is_public: true
        })
        .select()
        .single();
      
      if (error) throw error;
      collection = newCol;
    }
    return collection;
  };

  const addCard = async (
    cardName: string, 
    setName: string, 
    category: string = "pokemon", 
    condition: string = "near_mint"
  ) => {
    try {
      if (!user) throw new Error("User not logged in");
      
      // 1. Get or create collection
      const collection = await getDefaultCollection(category);

      // 2. Ensure set exists
      const setCode = setName.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 10);
      let { data: cardSet } = await supabase
        .from("card_sets")
        .select("id")
        .eq("category", category)
        .eq("code", setCode)
        .single();
        
      if (!cardSet) {
        const { data: newSet, error } = await supabase
          .from("card_sets")
          .insert({ category, name: setName, code: setCode })
          .select("id")
          .single();
        if (error) throw error;
        cardSet = newSet;
      }

      // 3. Ensure card exists
      let { data: card } = await supabase
        .from("cards")
        .select("id")
        .eq("name", cardName)
        .eq("set_id", cardSet.id)
        .limit(1)
        .single();

      if (!card) {
        const { data: newCard, error } = await supabase
          .from("cards")
          .insert({
            category,
            set_id: cardSet.id,
            name: cardName,
            rarity: "common",
            image_url: "https://via.placeholder.com/300x420/8B5CF6/FFFFFF?text=" + encodeURIComponent(cardName)
          })
          .select("id")
          .single();
        if (error) throw error;
        card = newCard;
      }

      // 4. Add to user_cards
      const { data: userCard, error: ucError } = await supabase
        .from("user_cards")
        .insert({
          user_id: user.id,
          collection_id: collection.id,
          card_id: card.id,
          condition,
          quantity: 1,
        })
        .select("*, cards(*, card_sets(*))")
        .single();
        
      if (ucError) throw ucError;
      
      if (userCard) {
        setCards((prev) => [userCard, ...prev]);
        return userCard;
      }
    } catch (err: any) {
      console.error("Failed to add card:", err);
      throw err;
    }
  };

  return { cards, isLoading, error, addCard, refresh: fetchCollection };
}
