import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Colors } from '../constants/Colors';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMarketplace } from '@colekt/shared';

export default function CreateListingScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { createListing } = useMarketplace();
  
  const userCardId = params.userCardId?.toString();
  const cardName = params.cardName?.toString() || 'Unknown Card';

  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('near_mint');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!userCardId) {
      Alert.alert('Error', 'No card selected.');
      return;
    }
    
    if (!price || isNaN(Number(price))) {
      Alert.alert('Error', 'Please enter a valid price.');
      return;
    }

    const priceCents = Math.round(parseFloat(price) * 100);
    
    setIsSubmitting(true);
    try {
      await createListing(userCardId, priceCents, condition);
      Alert.alert('Success', 'Listing created successfully!', [
        { text: 'OK', onPress: () => router.push('/(tabs)/marketplace') }
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create listing');
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sell Card</Text>
        <Text style={styles.subtitle}>{cardName}</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Price (€)</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="e.g. 50.00"
          placeholderTextColor={Colors.textTertiary}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Listing Condition</Text>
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
            <Text style={styles.saveButtonText}>Create Listing</Text>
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
    color: Colors.primary,
    marginTop: 8,
    fontWeight: '600',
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
