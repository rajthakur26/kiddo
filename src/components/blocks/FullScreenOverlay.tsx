/**
 * FullScreenOverlay.tsx
 * ----------------------------------------------------------------------------
 * The live-campaign animation layer (confetti / water splash / falling pencils).
 *
 * Two hard constraints from the brief:
 *   1. pointerEvents="none" on the wrapper so the animation NEVER occludes
 *      input — the user keeps tapping/scrolling the feed underneath.
 *   2. Remote Lottie is loaded from a URL and cached by lottie-react-native's
 *      native asset pipeline (it caches the parsed composition), so re-showing
 *      a campaign does not re-download or re-parse from scratch.
 *
 * Positioned absolutely to fill the screen, layered above the feed via a high
 * zIndex but transparent to touches.
 * ----------------------------------------------------------------------------
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import LottieView from 'lottie-react-native';
import type { OverlayConfig } from '../../types/schema';

interface FullScreenOverlayProps {
  overlay: OverlayConfig;
}

function FullScreenOverlayBase({ overlay }: FullScreenOverlayProps) {
  return (
    <View pointerEvents="none" style={styles.overlay}>
      <LottieView
        source={{ uri: overlay.animation_url }}
        autoPlay
        loop
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

export const FullScreenOverlay = React.memo(FullScreenOverlayBase);

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 999 },
});
