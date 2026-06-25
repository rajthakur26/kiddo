/**
 * DynamicCollection.tsx
 * ----------------------------------------------------------------------------
 * A horizontally scrolling carousel nested DEEP inside the master vertical
 * feed. This is the "virtualization boundary" requirement.
 *
 * Why the vertical feed keeps its momentum while you swipe horizontally:
 *   - The inner list is its OWN independent FlashList with horizontal={true}.
 *     Each axis owns its own scroll/gesture responder, so a horizontal pan is
 *     claimed by the inner list and never steals the vertical velocity of the
 *     outer feed.
 *   - The inner list is itself virtualized (FlashList recycling), so a long
 *     collection does not inflate the heap — only visible cards are mounted.
 *   - `nestedScrollEnabled` (Android) + a fixed row height keep the gesture
 *     arbitration clean and prevent layout thrash during fast scrolls.
 *   - `removeClippedSubviews` releases off-screen cards so memory stays flat
 *     over heavy scrolling (no leak growth).
 *
 * The card itself is the same memoized ProductCard used by the grid, so a
 * change to one card never re-renders the siblings.
 * ----------------------------------------------------------------------------
 */
import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import type { BlockProps, DynamicCollectionNode, Product } from '../../types/schema';
import { ProductCard } from './ProductCard';
import { useTheme } from '../../theme/ThemeContext';

const CARD_WIDTH = 150;

function DynamicCollectionBase({ node, onAction }: BlockProps<DynamicCollectionNode>) {
  const theme = useTheme();
  const products = Array.isArray(node.products) ? node.products : [];

  const renderItem: ListRenderItem<Product> = useCallback(
    ({ item }) => (
      <View style={{ width: CARD_WIDTH }}>
        <ProductCard product={item} onAction={onAction} />
      </View>
    ),
    [onAction]
  );

  const keyExtractor = useCallback((p: Product) => p.id, []);

  if (products.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: node.accentColor ?? theme.text }]}>
        {node.collectionTitle}
      </Text>
      <View style={styles.listHost}>
        <FlashList
          horizontal
          data={products}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          removeClippedSubviews
          contentContainerStyle={styles.listContent}
        />
      </View>
    </View>
  );
}

export const DynamicCollection = React.memo(DynamicCollectionBase);

const styles = StyleSheet.create({
  wrap: { marginVertical: 8 },
  title: { fontSize: 17, fontWeight: '700', marginHorizontal: 12, marginBottom: 4 },
  // A fixed height stabilizes the nested list and prevents vertical-layout
  // recalculation while the horizontal list scrolls.
  listHost: { height: 210 },
  listContent: { paddingHorizontal: 6 },
});
