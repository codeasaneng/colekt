"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase/client";
import { useAuth } from "./useAuth";

export function useOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!user) { setOrders([]); setIsLoading(false); return; }
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          listing:listing_id(
            *,
            user_cards(*, cards(*, card_sets(*)))
          ),
          buyer:buyer_id(id, email, raw_user_meta_data),
          seller:seller_id(id, email, raw_user_meta_data)
        `)
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order("created_at", { ascending: false });
      if (error) throw error;
      setOrders(data || []);
    } catch (err: any) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const createOrder = async (listingId: string, priceCents: number) => {
    if (!user) throw new Error("Not logged in");

    // Get listing to find seller
    const { data: listing, error: listingErr } = await supabase
      .from("listings")
      .select("seller_id, status")
      .eq("id", listingId)
      .single();
    if (listingErr || !listing) throw new Error("Listing not found");
    if (listing.status !== "active") throw new Error("Listing is no longer available");
    if (listing.seller_id === user.id) throw new Error("You cannot buy your own listing");

    // Create order
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        listing_id: listingId,
        buyer_id: user.id,
        seller_id: listing.seller_id,
        total_cents: priceCents,
        status: "pending_payment",
        currency: "EUR",
      })
      .select()
      .single();
    if (orderErr) throw orderErr;

    // Mark listing as sold
    await supabase.from("listings").update({ status: "sold" }).eq("id", listingId);

    await fetchOrders();
    return order;
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    const { data, error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .select()
      .single();
    if (error) throw error;
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    return data;
  };

  const purchases = orders.filter(o => o.buyer_id === user?.id);
  const sales = orders.filter(o => o.seller_id === user?.id);

  return { orders, purchases, sales, isLoading, error, createOrder, updateOrderStatus, refresh: fetchOrders };
}
