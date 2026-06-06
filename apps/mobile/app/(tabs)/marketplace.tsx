import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/Colors';

import { useMarketplace, formatPrice } from '@colekt/shared';
import { useRouter } from 'expo-router';

export default function MarketplaceScreen() {
  const { listings, isLoading } = useMarketplace();
  const router = useRouter();

  return (
    <View style={styles.container}>
      {isLoading ? (
        <Text style={{ color: Colors.textSecondary, textAlign: 'center', marginTop: 20 }}>Loading...</Text>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.card}
              onPress={() => {
                router.push({
                  pathname: "/card/[id]",
                  params: { 
                    id: item.id,
                    name: item.cards?.name,
                    imageUrl: item.cards?.imageUrl,
                    price: item.current_value_cents,
                    condition: item.condition || "Unknown",
                    set: item.cards?.setId,
                    rarity: item.cards?.rarity
                  }
                });
              }}
            >
              <Image source={{ uri: item.cards?.imageUrl || "https://via.placeholder.com/200x280" }} style={styles.image} />
              <View style={styles.content}>
                <Text style={styles.name} numberOfLines={2}>{item.cards?.name}</Text>
                <Text style={styles.seller}>By {item.users?.username || 'Unknown'}</Text>
                <Text style={styles.price}>{formatPrice(item.current_value_cents || 0)}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  image: {
    width: 100,
    height: 140,
    backgroundColor: Colors.surfaceHover,
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  name: {
    color: Colors.textPrimary,
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  seller: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  price: {
    color: Colors.secondary,
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 12,
  },
});
