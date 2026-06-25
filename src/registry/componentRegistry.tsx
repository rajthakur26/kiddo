/**
 * componentRegistry.tsx
 * ----------------------------------------------------------------------------
 * The Component Registry — a declarative Factory implemented as a hash-map
 * (NOT a switch statement). Backend node `type` strings are keys; values are
 * the React components that render them.
 *
 * Why a registry instead of a switch:
 *   - O(1) lookup and open/closed: adding a new block = one `register()` call,
 *     zero edits to the renderer.
 *   - Self-documenting: `registry.keys()` is the live capability list.
 *   - Decoupled: the renderer depends on the registry interface, not on the
 *     concrete components.
 *
 * RESILIENCE: `resolve()` returns `undefined` for any unregistered signature
 * (e.g. 'NEW_COMPONENT_V2'). The renderer treats that as "drop quietly",
 * preserving the surrounding view tree (see Renderer.tsx).
 * ----------------------------------------------------------------------------
 */
import React from 'react';
import type { BlockProps, IncomingNode } from '../types/schema';
import { BannerHero } from '../components/blocks/BannerHero';
import { ProductGrid2x2 } from '../components/blocks/ProductGrid2x2';
import { DynamicCollection } from '../components/blocks/DynamicCollection';

/** Every block conforms to this single render contract. */
export type BlockComponent = React.ComponentType<BlockProps<any>>;

class ComponentRegistry {
  private readonly map = new Map<string, BlockComponent>();

  register(type: string, component: BlockComponent): this {
    if (this.map.has(type) && __DEV__) {
      console.warn(`[Registry] Overwriting registration for "${type}"`);
    }
    this.map.set(type, component);
    return this;
  }

  /** Returns the component or undefined if the type is unsupported. */
  resolve(type: string): BlockComponent | undefined {
    return this.map.get(type);
  }

  has(type: string): boolean {
    return this.map.has(type);
  }

  keys(): string[] {
    return [...this.map.keys()];
  }
}

/**
 * The singleton registry, wired up once. New components are added here with a
 * fluent chain — this is the only place the renderer's capabilities are
 * declared.
 */
export const registry = new ComponentRegistry()
  .register('BANNER_HERO', BannerHero)
  .register('PRODUCT_GRID_2X2', ProductGrid2x2)
  .register('DYNAMIC_COLLECTION', DynamicCollection);

/** Convenience type-guard used by the renderer for logging/branching. */
export const isSupportedNode = (node: IncomingNode): boolean => registry.has(node.type);
