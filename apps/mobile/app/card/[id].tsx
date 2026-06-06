import React from 'react';
import {
  View, Text, StyleSheet, Image,
  ScrollView, TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { formatPrice } from '@colekt/shared';

export default function CardDetailScreen() {
  const { id, name, imageUrl, price, condition, rarity, set } = useLocalSearchParams();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri: (imageUrl as string) ||
                'https://via.placeholder.com/400x560/8B5CF6/FFFFFF?text=Card',
            }}
            style={styles.image}
            resizeMode="contain"
          />
          {condition ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{condition}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{name || 'Unknown Card'}</Text>
          <Text style={styles.subtitle}>
            {set || 'Unknown Set'} • {rarity || 'Common'}
          </Text>

          <Text style={styles.sectionTitle}>Market Data</Text>
          <View style={styles.marketGrid}>
            <View style={styles.marketCard}>
              <Text style={styles.marketLabel}>Est. Value</Text>
              <Text style={styles.marketValue}>
                {formatPrice(Number(price || 0))}
              </Text>
              <Text style={styles.marketTrend}>+5.2% (30d)</Text>
            </View>
            <View style={styles.marketCard}>
              <Text style={styles.marketLabel}>Active Listings</Text>
              <Text style={styles.marketValue}>12</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.sellButton}
          onPress={() =>
            router.push({
              pathname: '/create-listing',
              params: { userCardId: id as string, cardName: name as string },
            })
          }
        >
          <Text style={styles.sellButtonText}>Sell this Card</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <Text style={styles.closeButtonText}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  imageContainer: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: Colors.surfaceHover,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 400,
    borderRadius: 16,
  },
  badge: {
    position: 'absolute',
    top: 24,
    right: 24,
    backgroundColor: Colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  marketGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  marketCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
  },
  marketLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  marketValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  marketTrend: {
    fontSize: 12,
    color: Colors.success,
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
    flexDirection: 'row',
    gap: 12,
  },
  sellButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  sellButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  closeButton: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
});
