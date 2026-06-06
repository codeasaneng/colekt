import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, ActivityIndicator, Alert,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
import { useWants } from '@colekt/shared';

function priorityColor(p: string) {
  if (p === 'critical') return Colors.error;
  if (p === 'high') return Colors.warning;
  return Colors.textTertiary;
}

function AddWantModal({ visible, onClose, onAdd }: { visible: boolean; onClose: () => void; onAdd: (v: any) => Promise<void> }) {
  const [cardName, setCardName] = useState('');
  const [setName, setSetName] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    if (!cardName.trim()) { Alert.alert('Required', 'Please enter a card name.'); return; }
    setSaving(true);
    try {
      await onAdd({
        cardName: cardName.trim(),
        setName: setName.trim() || undefined,
        maxPriceCents: maxPrice ? Math.round(parseFloat(maxPrice) * 100) : undefined,
        priority,
      });
      setCardName(''); setSetName(''); setMaxPrice(''); setPriority('medium');
      onClose();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={modal.backdrop}>
        <View style={modal.sheet}>
          <View style={modal.header}>
            <Text style={modal.title}>Add to Want List</Text>
            <TouchableOpacity onPress={onClose}><FontAwesome5 name="times" size={18} color={Colors.textTertiary} /></TouchableOpacity>
          </View>
          <Text style={modal.label}>Card Name *</Text>
          <TextInput style={modal.input} value={cardName} onChangeText={setCardName} placeholder="e.g. Charizard" placeholderTextColor={Colors.textTertiary} />
          <Text style={modal.label}>Set (optional)</Text>
          <TextInput style={modal.input} value={setName} onChangeText={setSetName} placeholder="e.g. Base Set" placeholderTextColor={Colors.textTertiary} />
          <Text style={modal.label}>Max Price (€)</Text>
          <TextInput style={modal.input} value={maxPrice} onChangeText={setMaxPrice} placeholder="350" keyboardType="numeric" placeholderTextColor={Colors.textTertiary} />
          <Text style={modal.label}>Priority</Text>
          <View style={modal.priorities}>
            {(['low', 'medium', 'high', 'critical'] as const).map(p => (
              <TouchableOpacity key={p} style={[modal.priorityBtn, priority === p && { backgroundColor: Colors.primary, borderColor: Colors.primary }]} onPress={() => setPriority(p)}>
                <Text style={[modal.priorityText, priority === p && { color: 'white' }]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={modal.addBtn} onPress={handleAdd} disabled={saving}>
            {saving ? <ActivityIndicator color="white" /> : <Text style={modal.addBtnText}>Add to List</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function WantsScreen() {
  const { wants, isLoading, addWant, removeWant } = useWants();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);

  const filtered = wants.filter(w =>
    (w.cards?.name || w.card_name_fallback || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <AddWantModal visible={showModal} onClose={() => setShowModal(false)} onAdd={addWant} />

      <View style={styles.searchRow}>
        <FontAwesome5 name="search" size={14} color={Colors.textTertiary} style={{ marginRight: 8 }} />
        <TextInput style={styles.searchInput} placeholder="Search..." placeholderTextColor={Colors.textTertiary} value={search} onChangeText={setSearch} />
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
          <FontAwesome5 name="plus" size={14} color="white" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={Colors.primary} /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 16, paddingTop: 8 }}
          ListEmptyComponent={
            <View style={styles.center}>
              <FontAwesome5 name="heart" size={40} color={Colors.textTertiary} />
              <Text style={styles.emptyTitle}>{search ? 'No results' : 'Want list is empty'}</Text>
              <Text style={styles.emptyText}>{search ? 'Try a different search.' : 'Add cards to get matched with collectors.'}</Text>
            </View>
          }
          renderItem={({ item }) => {
            const name = item.cards?.name || item.card_name_fallback || 'Unknown';
            const set = item.cards?.card_sets?.name || item.set_name_fallback;
            const prio = item.priority || 'medium';
            return (
              <View style={styles.card}>
                <View style={[styles.priorityBar, { backgroundColor: priorityColor(prio) }]} />
                <View style={styles.cardContent}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardName} numberOfLines={1}>{name}</Text>
                    {set && <Text style={styles.cardSub}>{set}</Text>}
                    <Text style={[styles.prio, { color: priorityColor(prio) }]}>{prio.toUpperCase()}</Text>
                  </View>
                  <TouchableOpacity style={styles.removeBtn} onPress={() => removeWant(item.id)}>
                    <FontAwesome5 name="times" size={12} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, paddingTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: 'bold', color: Colors.textPrimary, marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  searchRow: { flexDirection: 'row', alignItems: 'center', margin: 16, marginBottom: 8, backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 14, height: 46 },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: 14 },
  addBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, marginBottom: 10, overflow: 'hidden' },
  priorityBar: { width: 4 },
  cardContent: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 14 },
  cardName: { fontWeight: '600', color: Colors.textPrimary, fontSize: 14 },
  cardSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  prio: { fontSize: 10, fontWeight: '700', marginTop: 4 },
  removeBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(239,68,68,0.1)', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
});

const modal = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  title: { fontSize: 18, fontWeight: 'bold', color: Colors.textPrimary },
  label: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: Colors.textPrimary, fontSize: 15 },
  priorities: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  priorityBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: Colors.border },
  priorityText: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
  addBtn: { backgroundColor: Colors.primary, padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 24 },
  addBtnText: { color: 'white', fontWeight: '700', fontSize: 15 },
});
