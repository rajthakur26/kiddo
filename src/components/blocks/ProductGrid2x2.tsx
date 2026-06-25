/**
 * ProductGrid2x2.tsx
 * A balanced 2x2 grid of product cards. Defensive: renders whatever products
 * exist (0..n) in rows of two, so a malformed payload with 3 or 5 items still
 * renders cleanly instead of throwing.
 */
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BlockProps, ProductGrid2x2Node } from '../../types/schema';
import { ProductCard } from './ProductCard';
import { useTheme } from '../../theme/ThemeContext';

function chunkPairs<T>(arr: T[]): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < arr.length; i += 2) rows.push(arr.slice(i, i + 2));
  return rows;
}

function ProductGrid2x2Base({ node, onAction }: BlockProps<ProductGrid2x2Node>) {
  const theme = useTheme();
  const products = Array.isArray(node.products) ? node.products : [];
  const rows = useMemo(() => chunkPairs(products), [products]);

  if (products.length === 0) return null; // graceful empty-state

  return (
    <View style={styles.wrap}>
      {!!node.title && (
        <Text style={[styles.title, { color: theme.text }]}>{node.title}</Text>
      )}
      {rows.map((row, idx) => (
        <View key={idx} style={styles.row}>
          {row.map((p) => (
            <ProductCard key={p.id} product={p} onAction={onAction} />
          ))}
          {/* keep last odd item left-aligned by padding the row */}
          {row.length === 1 && <View style={styles.spacer} />}
        </View>
      ))}
    </View>
  );
}

export const ProductGrid2x2 = React.memo(ProductGrid2x2Base);

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 6, marginVertical: 8 },
  title: { fontSize: 17, fontWeight: '700', marginHorizontal: 6, marginBottom: 4 },
  row: { flexDirection: 'row' },
  spacer: { flex: 1, margin: 6 },
});
