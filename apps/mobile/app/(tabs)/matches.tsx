import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Modal, TextInput, Alert,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
import { useMatches, useTrades, formatPrice } from '@colekt/shared';

function ProposeModal({
  match,
  onClose,
}: {
  match: any;
  onClose: () => void;
}) {
  const { proposeTrade } = useTrades();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handlePropose = async () => {
    setLoading(true);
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
      Alert.alert('Error', e.message || 'Failed to propose trade.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={m.backdrop}>
        <View style={m.sheet}>
          {done ? (
            <View style={m.successBox}>
              <FontAwesome5 name="check-circle" size={40} color={Colors.success} />
              <Text style={m.successTitle}>Trade Proposed!</Text>
              <Text style={m.successSub}>Check the Trades tab for updates.</Text>
            </View>
          ) : (
            <>
              <View style={m.header}>
                <Text style={m.title}>Propose Trade</Text>
                <TouchableOpacity onPress={onClose}>
                  <FontAwesome5 name="times" size={18} color={Colors.textTertiary} />
                </TouchableOpacity>
              </View>

              <View style={m.tradeRow}>
                <View style={m.tradeBox}>
                  <Text style={m.tradeLabel}>You Offer</Text>
                  <Text style={m.tradeName}>{match.youHave.cardName}</Text>
                  <Text style={m.tradePrice}>{formatPrice(match.youHave.valueCents)}</Text>
                </View>
                <FontAwesome5 name="exchange-alt" size={16} color={Colors.textTertiary} />
                <View style={m.tradeBox}>
                  <Text style={m.tradeLabel}>You Receive</Text>
                  <Text style={m.tradeName}>{match.theyHave.cardName}</Text>
                  <Text style={m.tradePrice}>{formatPrice(match.theyHave.valueCents)}</Text>
                </View>
              </View>

              <Text style={m.label}>Message (optional)</Text>
              <TextInput
                style={m.input}
                value={message}
                onChangeText={setMessage}
                placeholder="Hi! I'm interested in trading..."
                placeholderTextColor={Colors.textTertiary}
                multiline
                numberOfLines={3}
              />

              <TouchableOpacity style={m.btn} onPress={handlePropose} disabled={loading}>
                {loading
                  ? <ActivityIndicator color="white" />
                  : <Text style={m.btnText}>Send Trade Proposal</Text>}
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

export default function MatchesScreen() {
  const { matches, isLoading, refresh } = useMatches();
  const [proposing, setProposing] = useState<any | null>(null);

  if (isLoading) {
    return <View style={s.center}><ActivityIndicator size="large" color={Colors.primary} /></View>;
  }

  if (matches.length === 0) {
    return (
      <View style={s.center}>
        <FontAwesome5 name="magic" size={40} color={Colors.textTertiary} />
        <Text style={s.emptyTitle}>No matches yet</Text>
        <Text style={s.emptyText}>
          Add cards to your Want List and Collection — the algorithm will find bilateral trade opportunities automatically.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      {proposing && <ProposeModal match={proposing} onClose={() => setProposing(null)} />}

      <FlatList
        data={matches}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item: match }) => (
          <View style={s.card}>
            {/* Header */}
            <View style={s.cardHeader}>
              <View style={s.avatar}>
                <Text style={s.avatarText}>{(match.userEmail || '?')[0].toUpperCase()}</Text>
              </View>
              <Text style={s.email} numberOfLines={1}>{match.userEmail}</Text>
              <View style={s.scoreBadge}>
                <Text style={s.scoreText}>{match.matchScore}%</Text>
              </View>
            </View>

            {/* Cards */}
            <View style={s.tradeRow}>
              <View style={s.tradeBox}>
                <Text style={s.tradeLabel}>They Have</Text>
                <Text style={s.tradeName} numberOfLines={2}>{match.theyHave.cardName}</Text>
                <Text style={s.tradePrice}>{formatPrice(match.theyHave.valueCents)}</Text>
              </View>
              <FontAwesome5 name="exchange-alt" size={14} color={Colors.textTertiary} />
              <View style={s.tradeBox}>
                <Text style={s.tradeLabel}>You Have</Text>
                <Text style={s.tradeName} numberOfLines={2}>{match.youHave.cardName}</Text>
                <Text style={s.tradePrice}>{formatPrice(match.youHave.valueCents)}</Text>
              </View>
            </View>

            {/* Action */}
            <TouchableOpacity style={s.proposeBtn} onPress={() => setProposing(match)}>
              <FontAwesome5 name="handshake" size={14} color="white" />
              <Text style={s.proposeBtnText}>Propose Trade</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.textPrimary, marginTop: 16, marginBottom: 8, textAlign: 'center' },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  card: { backgroundColor: Colors.surface, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, marginBottom: 16, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.surfaceHover + '60' },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primary + '30', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: Colors.primary, fontWeight: 'bold', fontSize: 13 },
  email: { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  scoreBadge: { backgroundColor: Colors.primary + '20', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  scoreText: { color: Colors.primary, fontWeight: '700', fontSize: 12 },
  tradeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 12 },
  tradeBox: { flex: 1, alignItems: 'center' },
  tradeLabel: { fontSize: 10, color: Colors.textTertiary, marginBottom: 4, textTransform: 'uppercase', fontWeight: '700' },
  tradeName: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
  tradePrice: { fontSize: 12, fontWeight: '700', color: Colors.primary, marginTop: 4 },
  proposeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, margin: 12, marginTop: 0, backgroundColor: Colors.primary, padding: 13, borderRadius: 12 },
  proposeBtnText: { color: 'white', fontWeight: '700', fontSize: 14 },
});

const m = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: 'bold', color: Colors.textPrimary },
  tradeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  tradeBox: { flex: 1, backgroundColor: Colors.surfaceHover, borderRadius: 12, padding: 14, alignItems: 'center' },
  tradeLabel: { fontSize: 10, color: Colors.textTertiary, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  tradeName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary, textAlign: 'center' },
  tradePrice: { fontSize: 13, fontWeight: '700', color: Colors.primary, marginTop: 4 },
  label: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6 },
  input: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, borderRadius: 10, padding: 12, color: Colors.textPrimary, fontSize: 14, textAlignVertical: 'top', minHeight: 80, marginBottom: 20 },
  btn: { backgroundColor: Colors.primary, padding: 16, borderRadius: 14, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: '700', fontSize: 15 },
  successBox: { alignItems: 'center', paddingVertical: 32 },
  successTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.textPrimary, marginTop: 16 },
  successSub: { fontSize: 14, color: Colors.textSecondary, marginTop: 8 },
});
