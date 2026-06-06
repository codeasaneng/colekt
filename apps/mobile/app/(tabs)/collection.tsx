import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useCollection, formatPrice } from '@colekt/shared';
import { useRouter } from 'expo-router';

export default function CollectionScreen() {
  const { cards, isLoading } = useCollection();
  const router = useRouter();

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Loading collection...</Text>
      </View>
    );
  }

  if (cards.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Your collection is empty.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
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
                  price: item.cards?.averagePriceCents,
                  condition: item.condition,
                  set: item.cards?.setId,
                  rarity: item.cards?.rarity
                }
              });
            }}
          >
            <Image source={{ uri: item.cards?.imageUrl || "https://via.placeholder.com/200x280/8B5CF6/FFFFFF?text=No+Image" }} style={styles.image} />
            <View style={styles.cardContent}>
              <Text style={styles.name} numberOfLines={1}>{item.cards?.name || "Unknown"}</Text>
              <Text style={styles.set}>{item.cards?.setId || "Unknown"} • {item.cards?.rarity || ""}</Text>
              <Text style={styles.price}>{formatPrice(item.cards?.averagePriceCents || 0)}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 8,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  card: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  image: {
    width: '100%',
    aspectRatio: 2.5 / 3.5,
    backgroundColor: Colors.surfaceHover,
  },
  cardContent: {
    padding: 12,
  },
  name: {
    color: Colors.textPrimary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  set: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  price: {
    color: Colors.secondary,
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 6,
  },
});
