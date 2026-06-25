/**
 * dispatcher.ts
 * ----------------------------------------------------------------------------
 * The Universal Action Dispatcher.
 *
 * Atomic layout components (BannerHero, ProductCard, ...) are fully ignorant of
 * business logic. They emit a raw `Action` object and nothing else. ALL
 * interpretation, validation and side-effects are centralized here.
 *
 * Benefits:
 *   - Components stay pure/decoupled and trivially testable.
 *   - New action types are added in ONE place.
 *   - The discriminated `Action` union makes the switch exhaustive: if a new
 *     variant is added to schema.ts and not handled here, TypeScript errors at
 *     compile time (see the `never` assertion in the default branch).
 * ----------------------------------------------------------------------------
 */
import { Linking } from 'react-native';
import type { Action, CampaignId } from '../types/schema';
import { cartActions } from '../state/cartStore';

/**
 * Side-effects that the dispatcher needs from the host app (navigation, toasts,
 * campaign switching) are injected, keeping this module free of UI imports.
 */
export interface DispatcherDeps {
  setActiveCampaign: (id: CampaignId | null) => void;
  notify: (message: string) => void;
}

export function createActionDispatcher(deps: DispatcherDeps) {
  return function handleAction(action: Action): void {
    switch (action.type) {
      case 'ADD_TO_CART': {
        cartActions.add(action.payload);
        deps.notify(`Added ${action.payload.name} to cart`);
        return;
      }

      case 'DEEP_LINK': {
        // In a real app this routes through React Navigation's linking config.
        const { url } = action.payload;
        Linking.canOpenURL(url)
          .then((ok) => (ok ? Linking.openURL(url) : deps.notify(`Navigate: ${url}`)))
          .catch(() => deps.notify(`Navigate: ${url}`));
        return;
      }

      case 'OPEN_CAMPAIGN': {
        deps.setActiveCampaign(action.payload.campaignId);
        return;
      }

      case 'APPLY_MYSTERY_GIFT_COUPON': {
        deps.notify(`Mystery coupon applied: ${action.payload.code} 🎁`);
        return;
      }

      case 'BOOK_EVENT': {
        deps.notify(`Booking: ${action.payload.title}`);
        return;
      }

      case 'NOOP':
        return;

      default: {
        // Exhaustiveness guard. If a new Action variant is introduced and not
        // handled above, this line fails to compile — defensive by design.
        const _exhaustive: never = action;
        return _exhaustive;
      }
    }
  };
}

export type HandleAction = ReturnType<typeof createActionDispatcher>;
