/**
 * ProductCard.tsx
 * ----------------------------------------------------------------------------
 * The atomic, reusable product tile used by PRODUCT_GRID_2X2 and
 * DYNAMIC_COLLECTION.
 *
 * Two things make this card "render-cheap":
 *   1. React.memo with a custom comparator — props are stable (the product
 *      object is referentially stable from the parsed payload), so the card
 *      only re-renders when its OWN quantity changes.
 *   2. useItemQty(id) subscribes to a single store slice. Adding a different
 *      product changes a different slice and never re-renders this card.
 *
 * The card knows nothing about carts beyond "fire my action". It forwards the
 * server-provided action to the dispatcher and is otherwise pure UI.
 * ----------------------------------------------------------------------------
 */
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Action, Product } from '../../types/schema';
import { useItemQty } from '../../state/cartStore';
import { useTheme } from '../../theme/ThemeContext';

interface ProductCardProps {
  product: Product;
  onAction: (action: Action) => void;
}

function ProductCardBase({ product, onAction }: ProductCardProps) {
  const theme = useTheme();
  // SURGICAL subscription: only this product's qty.
  const qty = useItemQty(product.id);

  return (
    <View style={[styles.card, { backgroundColor: theme.surface }]}>
      <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
      <Text numberOfLines={2} style={[styles.name, { color: theme.text }]}>
        {product.name}
      </Text>
      <Text style={[styles.price, { color: theme.muted }]}>₹{product.price}</Text>

      <Pressable
        accessibilityRole="button"
        onPress={() => onAction(product.action)}
        style={({ pressed }: { pressed: boolean }) => [
          styles.cta,
          { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Text style={styles.ctaText}>{qty > 0 ? `In cart (${qty})` : 'Add'}</Text>
      </Pressable>
    </View>
  );
}

/**
 * Custom comparator: re-render only if the product identity or the action
 * reference changes. Quantity changes are handled internally by the store
 * subscription, so they don't need to flow through props.
 */
export const ProductCard = React.memo(
  ProductCardBase,
  (prev, next) =>
    prev.product.id === next.product.id &&
    prev.product.price === next.product.price &&
    prev.onAction === next.onAction
);

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 14,
    padding: 10,
    margin: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  image: { width: '100%', height: 96, borderRadius: 10, backgroundColor: '#EEE' },
  name: { fontSize: 13, fontWeight: '600', marginTop: 8, minHeight: 34 },
  price: { fontSize: 13, marginTop: 2, marginBottom: 8 },
  cta: { borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  ctaText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
});
