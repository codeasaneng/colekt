import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Colors } from '../constants/Colors';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCollection } from '@colekt/shared';

export default function AddCardScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { addCard } = useCollection();
  
  const [cardName, setCardName] = useState(params.name?.toString() || '');
  const [setName, setSetName] = useState(params.set?.toString() || '');
  const [category, setCategory] = useState('pokemon');
  const [condition, setCondition] = useState('near_mint');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!cardName || !setName) {
      Alert.alert('Missing fields', 'Please enter both card name and set name.');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await addCard(cardName, setName, category, condition);
      Alert.alert('Success', 'Card added to your collection!', [
        { text: 'OK', onPress: () => router.push('/(tabs)/collection') }
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to add card');
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Add Card</Text>
        <Text style={styles.subtitle}>Confirm card details</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Card Name</Text>
        <TextInput
          style={styles.input}
          value={cardName}
          onChangeText={setCardName}
          placeholder="e.g. Charizard"
          placeholderTextColor={Colors.textTertiary}
        />

        <Text style={styles.label}>Set Name</Text>
        <TextInput
          style={styles.input}
          value={setName}
          onChangeText={setSetName}
          placeholder="e.g. Base Set"
          placeholderTextColor={Colors.textTertiary}
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.buttonRow}>
          {['pokemon', 'magic', 'yugioh'].map((cat) => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.chip, category === cat && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Condition</Text>
        <View style={styles.buttonRow}>
          {['near_mint', 'excellent', 'played', 'poor'].map((cond) => (
            <TouchableOpacity 
              key={cond} 
              style={[styles.chip, condition === cond && styles.chipActive]}
              onPress={() => setCondition(cond)}
            >
              <Text style={[styles.chipText, condition === cond && styles.chipTextActive]}>
                {cond.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isSubmitting}>
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Add to Collection</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()} disabled={isSubmitting}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 24,
    paddingTop: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  form: {
    padding: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: Colors.surface,
    height: 56,
    borderRadius: 12,
    paddingHorizontal: 16,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#fff',
  },
  footer: {
    padding: 24,
    paddingBottom: 48,
    gap: 12,
  },
  saveButton: {
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    height: 56,
    backgroundColor: 'transparent',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
