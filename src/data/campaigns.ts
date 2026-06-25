/**
 * campaigns.ts
 * ----------------------------------------------------------------------------
 * Three distinct live-campaign payloads. Each is a self-contained config the
 * client can switch to instantly at runtime — different theme skin, different
 * full-screen overlay animation, and campaign-specific feed nodes — all with
 * ZERO binary update. This mirrors how a real backend would emit contextual
 * festival overlays.
 *
 * Lottie URLs point at LottieFiles' public CDN so the demo runs out of the box.
 * Swap them for your gateway's signed asset URLs in production.
 * ----------------------------------------------------------------------------
 */
import type { Campaign, CampaignId } from '../types/schema';

const lottie = (file: string) =>
  `https://lottie.host/${file}`; // placeholder host; replace with real assets

export const CAMPAIGNS: Record<CampaignId, Campaign> = {
  BACK_TO_SCHOOL: {
    id: 'BACK_TO_SCHOOL',
    label: 'Back to School',
    theme: { primary: '#1565C0', background: '#FFFDE7', surface: '#FFFFFF', text: '#0D2B4E', muted: '#5C6B7A' },
    overlay: {
      type: 'FULL_SCREEN_OVERLAY',
      animation_url: 'https://assets10.lottiefiles.com/packages/lf20_touohxv0.json',
    },
    nodes: [
      {
        id: 'bts-hero',
        type: 'BANNER_HERO',
        title: 'Back to School Mega-Sale',
        subtitle: 'Lunchboxes, bags & more',
        image: 'https://picsum.photos/seed/bts/800/400',
        action: { type: 'DEEP_LINK', payload: { url: '/campaign/back-to-school' } },
      },
      {
        id: 'bts-row',
        type: 'DYNAMIC_COLLECTION',
        collectionTitle: 'Lunchboxes & Bags',
        accentColor: '#1565C0',
        products: [
          { id: 'lb1', name: 'Insulated Lunchbox', price: 699, image: 'https://picsum.photos/seed/lb1/200', action: { type: 'ADD_TO_CART', payload: { id: 'lb1', name: 'Insulated Lunchbox', price: 699 } } },
          { id: 'lb2', name: 'School Backpack', price: 1299, image: 'https://picsum.photos/seed/lb2/200', action: { type: 'ADD_TO_CART', payload: { id: 'lb2', name: 'School Backpack', price: 1299 } } },
          { id: 'lb3', name: 'Water Bottle', price: 399, image: 'https://picsum.photos/seed/lb3/200', action: { type: 'ADD_TO_CART', payload: { id: 'lb3', name: 'Water Bottle', price: 399 } } },
          { id: 'lb4', name: 'Pencil Pouch', price: 199, image: 'https://picsum.photos/seed/lb4/200', action: { type: 'ADD_TO_CART', payload: { id: 'lb4', name: 'Pencil Pouch', price: 199 } } },
        ],
      },
    ],
  },

  SUMMER_PLAYHOUSE: {
    id: 'SUMMER_PLAYHOUSE',
    label: 'Summer Playhouse',
    theme: { primary: '#0288D1', background: '#E1F5FE', surface: '#FFFFFF', text: '#013A63', muted: '#4A7A95' },
    overlay: {
      type: 'FULL_SCREEN_OVERLAY',
      animation_url: 'https://assets1.lottiefiles.com/packages/lf20_x62chJ.json',
    },
    nodes: [
      {
        id: 'sp-hero',
        type: 'BANNER_HERO',
        title: 'Summer Playhouse Festival',
        subtitle: 'Splash into summer',
        image: 'https://picsum.photos/seed/sp/800/400',
        action: { type: 'DEEP_LINK', payload: { url: '/campaign/summer-playhouse' } },
      },
      {
        id: 'sp-row',
        type: 'DYNAMIC_COLLECTION',
        collectionTitle: 'Petting Zoo Tickets',
        accentColor: '#0288D1',
        products: [
          { id: 'pz1', name: 'Petting Zoo — Single', price: 250, image: 'https://picsum.photos/seed/pz1/200', action: { type: 'BOOK_EVENT', payload: { eventId: 'pz1', title: 'Petting Zoo — Single' } } },
          { id: 'pz2', name: 'Petting Zoo — Family', price: 800, image: 'https://picsum.photos/seed/pz2/200', action: { type: 'BOOK_EVENT', payload: { eventId: 'pz2', title: 'Petting Zoo — Family' } } },
          { id: 'pz3', name: 'Beach Ball Combo', price: 349, image: 'https://picsum.photos/seed/pz3/200', action: { type: 'ADD_TO_CART', payload: { id: 'pz3', name: 'Beach Ball Combo', price: 349 } } },
        ],
      },
    ],
  },

  MYSTERY_CARNIVAL: {
    id: 'MYSTERY_CARNIVAL',
    label: 'Mystery Gift Carnival',
    theme: { primary: '#D32F2F', background: '#FFEBEE', surface: '#FFFFFF', text: '#5A0E0E', muted: '#9E5B5B' },
    overlay: {
      type: 'FULL_SCREEN_OVERLAY',
      animation_url: 'https://assets.example.com/confetti_carnival.json',
    },
    nodes: [
      {
        id: 'mc-hero',
        type: 'BANNER_HERO',
        title: 'Mystery Gift Carnival',
        subtitle: 'Unwrap a surprise on every order',
        image: 'https://picsum.photos/seed/mc/800/400',
        action: { type: 'APPLY_MYSTERY_GIFT_COUPON', payload: { code: 'CARNIVAL50' } },
      },
      {
        id: 'mc-row',
        type: 'DYNAMIC_COLLECTION',
        collectionTitle: 'Tap to reveal your gift 🎁',
        accentColor: '#D32F2F',
        products: [
          { id: 'mg1', name: 'Mystery Box S', price: 199, image: 'https://picsum.photos/seed/mg1/200', action: { type: 'APPLY_MYSTERY_GIFT_COUPON', payload: { code: 'GIFT-S' } } },
          { id: 'mg2', name: 'Mystery Box M', price: 399, image: 'https://picsum.photos/seed/mg2/200', action: { type: 'APPLY_MYSTERY_GIFT_COUPON', payload: { code: 'GIFT-M' } } },
          { id: 'mg3', name: 'Mystery Box L', price: 699, image: 'https://picsum.photos/seed/mg3/200', action: { type: 'APPLY_MYSTERY_GIFT_COUPON', payload: { code: 'GIFT-L' } } },
        ],
      },
    ],
  },
};

export const CAMPAIGN_LIST: Campaign[] = Object.values(CAMPAIGNS);
