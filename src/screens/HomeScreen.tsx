/**
 * HomeScreen.tsx
 * ----------------------------------------------------------------------------
 * Composition root for the renderer. Responsibilities:
 *   - Hold the active-campaign runtime state (the only piece of "page" state).
 *   - Merge the base payload theme with the active campaign theme and inject it
 *     through ThemeProvider (OTA theming).
 *   - Merge campaign-injected nodes on top of the base feed.
 *   - Build the dispatcher with host side-effects (campaign switching, toasts).
 *   - Mount the single vertical Renderer + the pointer-transparent overlay.
 *
 * Note how little re-renders here: switching a campaign changes the Provider
 * value and the node array, but individual cards still isolate their cart
 * updates via the Zustand store.
 * ----------------------------------------------------------------------------
 */
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Action, CampaignId, HomepagePayload, IncomingNode } from '../types/schema';
import payload from '../data/homepage.json';
import { CAMPAIGNS, CAMPAIGN_LIST } from '../data/campaigns';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';
import { createActionDispatcher } from '../actions/dispatcher';
import { Renderer } from '../components/Renderer';
import { FullScreenOverlay } from '../components/blocks/FullScreenOverlay';
import { useCartCount } from '../state/cartStore';

const basePayload = payload as HomepagePayload;

/** Header badge — subscribes ONLY to the cart count selector. */
function CartBadge() {
  const count = useCartCount();
  const theme = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: theme.primary }]}>
      <Text style={styles.badgeText}>🛒 {count}</Text>
    </View>
  );
}

function Header({
  active,
  onSelect,
}: {
  active: CampaignId | null;
  onSelect: (id: CampaignId | null) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={[styles.brand, { color: theme.text }]}>Kiddo</Text>
        <CartBadge />
      </View>
      <View style={styles.chips}>
        <Chip label="Default" selected={active === null} onPress={() => onSelect(null)} />
        {CAMPAIGN_LIST.map((c) => (
          <Chip
            key={c.id}
            label={c.label}
            selected={active === c.id}
            onPress={() => onSelect(c.id)}
          />
        ))}
      </View>
    </View>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: theme.primary, backgroundColor: selected ? theme.primary : 'transparent' },
      ]}
    >
      <Text style={[styles.chipText, { color: selected ? '#FFF' : theme.primary }]}>{label}</Text>
    </Pressable>
  );
}

function HomeInner() {
  const [activeCampaign, setActiveCampaign] = useState<CampaignId | null>(null);

  const campaign = activeCampaign ? CAMPAIGNS[activeCampaign] : null;

  // OTA theme = base theme overridden by the active campaign's theme.
  const theme = useMemo(
    () => ({ ...basePayload.theme, ...(campaign?.theme ?? {}) }),
    [campaign]
  );

  // Feed = campaign nodes (if any) prepended to the base feed.
  const nodes: IncomingNode[] = useMemo(
    () => (campaign ? [...campaign.nodes, ...basePayload.nodes] : basePayload.nodes),
    [campaign]
  );

  const handleAction = useMemo(
    () =>
      createActionDispatcher({
        setActiveCampaign,
        notify: (msg) => Alert.alert('Kiddo', msg),
      }),
    []
  );

  const onAction = useCallback((a: Action) => handleAction(a), [handleAction]);

  return (
    <ThemeProvider theme={theme}>
      <SafeAreaView style={[styles.root, { backgroundColor: theme.background ?? '#FFF' }]}>
        <View style={styles.fill}>
          <Renderer
            nodes={nodes}
            onAction={onAction}
            ListHeaderComponent={
              <Header active={activeCampaign} onSelect={setActiveCampaign} />
            }
          />
          {/* Pointer-transparent live campaign overlay, above the feed. */}
          {campaign?.overlay && <FullScreenOverlay overlay={campaign.overlay} />}
        </View>
      </SafeAreaView>
    </ThemeProvider>
  );
}

export default function HomeScreen() {
  return <HomeInner />;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { flex: 1 },
  header: { paddingHorizontal: 14, paddingTop: 8, paddingBottom: 4 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontSize: 26, fontWeight: '900' },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeText: { color: '#FFF', fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  chip: { borderWidth: 1.5, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, marginBottom: 8 },
  chipText: { fontWeight: '700', fontSize: 12 },
});
