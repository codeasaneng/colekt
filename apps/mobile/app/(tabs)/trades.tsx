import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTrades } from '@colekt/shared';

function statusBadge(status: string) {
  if (status === 'accepted') return { label: 'Accepted', bg: 'rgba(34,197,94,0.15)', color: Colors.success };
  if (status === 'declined') return { label: 'Declined', bg: 'rgba(239,68,68,0.15)', color: Colors.error };
  if (status === 'cancelled') return { label: 'Cancelled', bg: 'rgba(113,113,122,0.15)', color: Colors.textTertiary };
  return { label: 'Pending', bg: 'rgba(245,158,11,0.15)', color: Colors.warning };
}

export default function TradesScreen() {
  const { trades, isLoading, respondTrade } = useTrades();

  if (isLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>;
  }

  if (trades.length === 0) {
    return (
      <View style={styles.center}>
        <FontAwesome5 name="exchange-alt" size={40} color={Colors.textTertiary} />
        <Text style={styles.emptyTitle}>No active trades</Text>
        <Text style={styles.emptyText}>Find smart matches to start trading.</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: 16 }}
      data={trades}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        const badge = statusBadge(item.status);
        const offered = (item.trade_items || []).filter((i: any) => i.direction === 'offered');
        const requested = (item.trade_items || []).filter((i: any) => i.direction === 'requested');
        return (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.tradeId}>Trade #{item.id.slice(0, 8)}</Text>
              <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                <Text style={[styles.badgeText, { color: badge.color }]}>{badge.label}</Text>
              </View>
            </View>

            <View style={styles.tradeRow}>
              <View style={styles.tradeCard}>
                <Text style={styles.tradeLabel}>Offered</Text>
                <Text style={styles.tradeName} numberOfLines={2}>
                  {offered.map((i: any) => i.user_cards?.cards?.name || 'Card').join(', ') || '—'}
                </Text>
              </View>
              <FontAwesome5 name="exchange-alt" size={16} color={Colors.textTertiary} />
              <View style={styles.tradeCard}>
                <Text style={styles.tradeLabel}>Requested</Text>
                <Text style={styles.tradeName} numberOfLines={2}>
                  {requested.map((i: any) => i.user_cards?.cards?.name || 'Card').join(', ') || '—'}
                </Text>
              </View>
            </View>

            {item.status === 'pending' && (
              <View style={styles.actionRow}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'rgba(34,197,94,0.15)' }]} onPress={() => respondTrade(item.id, 'accepted')}>
                  <Text style={[styles.actionBtnText, { color: Colors.success }]}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: 'rgba(239,68,68,0.15)' }]} onPress={() => respondTrade(item.id, 'declined')}>
                  <Text style={[styles.actionBtnText, { color: Colors.error }]}>Decline</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.textPrimary, marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  card: { backgroundColor: Colors.surface, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 16, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tradeId: { fontSize: 12, color: Colors.textTertiary, fontWeight: '600' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  tradeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 12 },
  tradeCard: { flex: 1, alignItems: 'center' },
  tradeLabel: { fontSize: 11, color: Colors.textTertiary, marginBottom: 4 },
  tradeName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
  actionRow: { flexDirection: 'row', gap: 10, padding: 12, paddingTop: 0 },
  actionBtn: { flex: 1, padding: 10, borderRadius: 10, alignItems: 'center' },
  actionBtnText: { fontWeight: '700', fontSize: 14 },
});
