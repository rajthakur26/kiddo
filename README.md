# Kiddo — Server-Driven UI (SDUI) Homepage Renderer

A production-shaped React Native homepage engine. The frontend is a **dumb
rendering layer**: it ingests a JSON payload, builds the screen tree from a
**Component Registry (Factory Pattern)**, themes it over-the-air, and routes all
interactions through a single **Action Dispatcher** — with zero App Store /
Play Store release cycles required to change the homepage or run live campaigns.

## Run it

```bash
npm install          # or: npx expo install   (recommended, matches native versions)
npm start            # then press i / a, or scan the QR with Expo Go
npm run typecheck    # tsc --noEmit, strict mode
```

> Native deps (`@shopify/flash-list`, `lottie-react-native`,
> `react-native-safe-area-context`) are pinned for **Expo SDK 52 / RN 0.76**.
> If you use a different SDK, run `npx expo install <pkg>` so versions align.

## How requirements map to code

| Requirement | Where | Notes |
|---|---|---|
| **A. JSON schema + Component Registry (Factory)** | `src/registry/componentRegistry.tsx`, `src/types/schema.ts`, `src/data/homepage.json` | Hash-map registry, **not** a switch. `register()` chain; O(1) `resolve()`. |
| **Resilience: drop unknown types** | `src/components/Renderer.tsx` (`FeedRow`) | Unregistered type → `null`, logged in dev only. The payload ships a real `NEW_COMPONENT_V2` node to prove it. |
| **B. Nested horizontal list, no momentum break** | `src/components/blocks/DynamicCollection.tsx` | Independent horizontal `FlashList`, each axis owns its gesture responder; `removeClippedSubviews` keeps heap flat. |
| **C. Universal Action Dispatcher** | `src/actions/dispatcher.ts` | Central `handleAction`; components only emit raw `Action`s. Exhaustive `switch` guarded by a `never` assertion. |
| **D. Single vertical FlashList + perf** | `src/components/Renderer.tsx` | One `FlashList`; stable `keyExtractor` (node.id); `getItemType` for per-type view recycling; every block `React.memo`. |
| **Adv A. Campaign overlay engine** | `src/data/campaigns.ts`, `src/components/blocks/FullScreenOverlay.tsx` | 3 distinct campaigns (theme + Lottie + nodes). Overlay is full-screen, `pointerEvents="none"`, remote Lottie cached by the native pipeline. |
| **Adv B. OTA theming via Context** | `src/theme/ThemeContext.tsx` | Theme injected at root; every block samples `useTheme()`. Campaign theme overrides the base instantly. |
| **Adv C. State collocation / re-render isolation** | `src/state/cartStore.ts`, `src/components/blocks/ProductCard.tsx` | Zustand selectors. A card subscribes to **its own** qty via `useItemQty(id)`; adding one item never re-renders the other 30+ blocks. |

## The re-render isolation argument (the key one)

Cart state lives in a **Zustand** store, not Context. Each `ProductCard` reads
only its own slice:

```ts
const qty = useItemQty(product.id); // state.items[id]?.qty
```

Zustand re-renders a component only when its **selected value** changes, so
incrementing item *A* never touches the card for item *B* — and never re-renders
the surrounding feed rows. The header badge subscribes to a separate
`useCartCount()` selector, so it updates in isolation too. Putting the cart in
Context would have re-rendered the whole subtree on every tap — exactly the
anti-pattern the brief warns against. Cards are also `React.memo`'d so stable
props don't trigger renders.

## Architecture at a glance

```
JSON payload ──▶ Renderer (single vertical FlashList)
                   │  getItemType -> view recycling per node type
                   │  keyExtractor -> stable node.id
                   ▼
              Component Registry  (type string ──▶ React component)
                   │  unknown type ─▶ null (graceful drop)
                   ▼
        BannerHero / ProductGrid2x2 / DynamicCollection
                   │  emit raw Action only
                   ▼
              handleAction(dispatcher) ──▶ cart store / linking / campaigns

ThemeProvider wraps the root  ·  FullScreenOverlay floats above (pointerEvents none)
```

## Design choices worth defending in the interview

- **Registry over `switch`** — open/closed: a new block is one `register()`
  line, zero renderer edits. `registry.keys()` is the live capability list.
- **Discriminated unions everywhere** — `LayoutNode` and `Action` are closed
  unions, so the dispatcher and renderer narrow exhaustively; a new variant
  that isn't handled fails compilation (`never` guard).
- **Per-row error boundary** (`BlockErrorBoundary`) — a throwing block drops
  only its own row; the feed survives corrupt metadata.
- **`getItemType`** — FlashList recycles views per node type, sustaining frame
  rate and keeping allocations flat during heavy scroll.

## Notes / where to extend

- `DEEP_LINK` currently uses `Linking`; wire it to React Navigation's linking
  config in a real app.
- Campaign Lottie URLs are public placeholders — replace with your gateway's
  signed asset URLs. The Mystery Carnival uses the brief's
  `confetti_carnival.json` URL as-is.
- Real payloads should be validated at the boundary (e.g. `zod`) before they
  hit the registry; the types here define that contract.
```
