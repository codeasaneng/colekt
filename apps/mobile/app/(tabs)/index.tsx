import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useCollection, formatPrice } from '@colekt/shared';

export default function DashboardScreen() {
  const { cards, isLoading } = useCollection();

  const totalValue = cards.reduce((acc, curr) => acc + (curr.cards?.averagePriceCents || 0), 0);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome back, Collector</Text>
        <Text style={styles.subtitle}>Here is your collection status</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Portfolio Value</Text>
        <Text style={styles.cardValue}>{isLoading ? '...' : formatPrice(totalValue)}</Text>
      </View>

      <View style={styles.gridRow}>
        <View style={[styles.card, styles.gridCard]}>
          <Text style={styles.cardTitle}>Cards Owned</Text>
          <Text style={styles.cardValue}>{isLoading ? '...' : cards.length}</Text>
        </View>
        <View style={[styles.card, styles.gridCard]}>
          <Text style={styles.cardTitle}>Smart Matches</Text>
          <Text style={styles.cardValue}>24</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  cardSub: {
    fontSize: 12,
    color: Colors.success,
    marginTop: 8,
    fontWeight: '500',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gridCard: {
    flex: 0.48,
  },
});
