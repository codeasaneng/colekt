"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "../lib/supabase/client";
import { useAuth } from "./useAuth";

export function useMessages(otherUserId: string | null) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    if (!user || !otherUserId) { setMessages([]); setIsLoading(false); return; }
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("id, sender_id, content, created_at, read_at")
        .or(
          `and(sender_id.eq.${user.id}),and(sender_id.eq.${otherUserId})`
        )
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Filter to only messages between these two users
      const filtered = (data || []).filter(
        m => m.sender_id === user.id || m.sender_id === otherUserId
      );
      setMessages(filtered);

      // Mark received messages as read
      const unread = filtered.filter(m => m.sender_id === otherUserId && !m.read_at).map(m => m.id);
      if (unread.length > 0) {
        await supabase.from("messages").update({ read_at: new Date().toISOString() }).in("id", unread);
      }
    } catch (err: any) {
      console.warn("useMessages fetch failed:", err.message);
    } finally {
      setIsLoading(false);
    }
  }, [user, otherUserId]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  // Real-time subscription
  useEffect(() => {
    if (!user || !otherUserId) return;
    const channel = supabase
      .channel(`messages:${[user.id, otherUserId].sort().join("-")}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `sender_id=eq.${otherUserId}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new]);
        supabase.from("messages").update({ read_at: new Date().toISOString() }).eq("id", payload.new.id);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, otherUserId]);

  const sendMessage = async (content: string) => {
    if (!user || !otherUserId || !content.trim()) return;
    const { data, error } = await supabase
      .from("messages")
      .insert({ sender_id: user.id, content: content.trim() })
      .select()
      .single();
    if (error) throw error;
    if (data) setMessages(prev => [...prev, data]);
    return data;
  };

  return { messages, isLoading, sendMessage, refresh: fetchMessages };
}
