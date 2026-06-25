/**
 * schema.ts
 * ----------------------------------------------------------------------------
 * The single source of truth for the Server-Driven UI (SDUI) contract.
 *
 * Everything the backend can send is modeled here as STRICT, discriminated
 * unions. This is what lets the renderer stay type-safe even though the layout
 * is fully dynamic and "unpredictable" at compile time:
 *   - Every node carries a literal `type` tag -> exhaustive narrowing.
 *   - Every interactive node carries an `Action` from a closed action union.
 *   - Unknown server types are represented explicitly so the engine can drop
 *     them gracefully instead of crashing.
 * ----------------------------------------------------------------------------
 */

/* ------------------------------ ACTIONS ---------------------------------- */
/**
 * The closed set of actions the backend may bind to any interactive node.
 * Atomic components NEVER interpret these — they only forward them to the
 * central dispatcher (see src/actions/dispatcher.ts).
 */
export type Action =
  | { type: 'ADD_TO_CART'; payload: { id: string; name: string; price: number } }
  | { type: 'DEEP_LINK'; payload: { url: string } }
  | { type: 'OPEN_CAMPAIGN'; payload: { campaignId: CampaignId } }
  | { type: 'APPLY_MYSTERY_GIFT_COUPON'; payload: { code: string } }
  | { type: 'BOOK_EVENT'; payload: { eventId: string; title: string } }
  | { type: 'NOOP' };

/** Helper: extract a specific action variant by its tag. */
export type ActionOf<T extends Action['type']> = Extract<Action, { type: T }>;

/* ------------------------------ THEME ------------------------------------ */
/**
 * The OTA theme matrix delivered inside the payload. Injected via React Context
 * at the root so every child can re-skin instantly with no binary update.
 */
export interface Theme {
  primary: string;
  background: string;
  /** Optional accents — components fall back to sensible defaults if absent. */
  surface?: string;
  text?: string;
  muted?: string;
}

/* ----------------------------- PRODUCTS ---------------------------------- */
export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  /** Action fired when the card's primary CTA is pressed. */
  action: Action;
}

/* ------------------------------ NODES ------------------------------------ */
/**
 * Base shape shared by every layout node. `id` is mandatory and stable — it is
 * the key used by the virtualized list (keyExtractor) for index stability.
 */
interface BaseNode {
  id: string;
  type: string;
}

export interface BannerHeroNode extends BaseNode {
  type: 'BANNER_HERO';
  title: string;
  subtitle?: string;
  image: string;
  action: Action;
}

export interface ProductGrid2x2Node extends BaseNode {
  type: 'PRODUCT_GRID_2X2';
  title?: string;
  /** Exactly four items render a balanced 2x2; fewer/more handled defensively. */
  products: Product[];
}

export interface DynamicCollectionNode extends BaseNode {
  type: 'DYNAMIC_COLLECTION';
  /** Server-pushed contextual theme label, e.g. "Snacks under ₹99". */
  collectionTitle: string;
  accentColor?: string;
  products: Product[];
}

/**
 * The union of all KNOWN nodes. Note the trailing `UnknownNode`: the backend is
 * allowed to send types we have never heard of (e.g. 'NEW_COMPONENT_V2'). We
 * model that case explicitly so parsing stays total and the registry can fail
 * gracefully rather than throw.
 */
export type LayoutNode =
  | BannerHeroNode
  | ProductGrid2x2Node
  | DynamicCollectionNode;

export interface UnknownNode extends BaseNode {
  type: string; // any unrecognized signature
  [key: string]: unknown;
}

/** What actually comes off the wire: a known node OR an unknown one. */
export type IncomingNode = LayoutNode | UnknownNode;

/* ---------------------------- CAMPAIGNS ---------------------------------- */
export type CampaignId = 'BACK_TO_SCHOOL' | 'SUMMER_PLAYHOUSE' | 'MYSTERY_CARNIVAL';

export interface OverlayConfig {
  type: 'FULL_SCREEN_OVERLAY';
  /** Remote Lottie JSON describing confetti / splash / falling pencils etc. */
  animation_url: string;
}

export interface Campaign {
  id: CampaignId;
  label: string;
  theme: Theme;
  overlay: OverlayConfig | null;
  /** Extra nodes this campaign injects into the feed (lunchboxes row, etc.). */
  nodes: IncomingNode[];
}

/* ------------------------------ PAYLOAD ---------------------------------- */
/**
 * The complete homepage payload the gateway returns. `theme` is the default
 * skin; an active campaign can override it at runtime.
 */
export interface HomepagePayload {
  theme: Theme;
  nodes: IncomingNode[];
}

/* --------------------------- COMPONENT CONTRACT -------------------------- */
/**
 * Every registered block receives exactly this prop shape. The `node` is typed
 * as `IncomingNode` at the boundary and narrowed inside each component, so a
 * malformed node can be validated before render.
 */
export interface BlockProps<N extends IncomingNode = IncomingNode> {
  node: N;
  /** The ONLY way a block talks to the outside world. */
  onAction: (action: Action) => void;
}
