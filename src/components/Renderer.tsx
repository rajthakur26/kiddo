/**
 * Renderer.tsx
 * ----------------------------------------------------------------------------
 * The engine. Streams the ENTIRE layout profile through ONE vertical FlashList.
 *
 * Performance contract:
 *   - Single virtualized list -> only on-screen blocks are mounted.
 *   - `keyExtractor` uses the stable node.id -> precise index stability, no
 *     remounts on data changes.
 *   - `getItemType` returns the node type -> FlashList recycles views per type,
 *     so scrolling past 100 banners reuses banner views instead of allocating
 *     fresh ones (sustained frame rate, flat heap).
 *   - Each block is wrapped once and memoized; a cart mutation inside a card
 *     never bubbles a re-render up to the list row.
 *
 * Resilience contract:
 *   - Unknown node types resolve to `undefined` from the registry and render
 *     `null` (dropped quietly). One corrupt node can never blank the screen.
 *   - Each row is wrapped in an error boundary so a throwing block is isolated
 *     and the rest of the feed stays alive.
 * ----------------------------------------------------------------------------
 */
import React, { useCallback } from 'react';
import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import type { Action, IncomingNode } from '../types/schema';
import { registry } from '../registry/componentRegistry';
import { BlockErrorBoundary } from './BlockErrorBoundary';

interface RendererProps {
  nodes: IncomingNode[];
  onAction: (action: Action) => void;
  ListHeaderComponent?: React.ReactElement | null;
}

/** A single, memoized feed row. */
const FeedRow = React.memo(function FeedRow({
  node,
  onAction,
}: {
  node: IncomingNode;
  onAction: (action: Action) => void;
}) {
  const Block = registry.resolve(node.type);

  // RESILIENCE: unsupported signature -> drop quietly, keep the tree stable.
  if (!Block) {
    if (__DEV__) console.warn(`[Renderer] Dropping unsupported node type "${node.type}"`);
    return null;
  }

  return (
    <BlockErrorBoundary nodeId={node.id} nodeType={node.type}>
      <Block node={node} onAction={onAction} />
    </BlockErrorBoundary>
  );
});

export function Renderer({ nodes, onAction, ListHeaderComponent }: RendererProps) {
  const renderItem: ListRenderItem<IncomingNode> = useCallback(
    ({ item }) => <FeedRow node={item} onAction={onAction} />,
    [onAction]
  );

  // Stable identity key — drives index stability across payload swaps.
  const keyExtractor = useCallback((item: IncomingNode) => item.id, []);

  // View recycling bucket per node type for high frame-rate scrolling.
  const getItemType = useCallback((item: IncomingNode) => item.type, []);

  return (
    <FlashList
      data={nodes}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      getItemType={getItemType}
      ListHeaderComponent={ListHeaderComponent ?? undefined}
      showsVerticalScrollIndicator={false}
      // Keeps heap flat over long scroll sessions.
      removeClippedSubviews
    />
  );
}
