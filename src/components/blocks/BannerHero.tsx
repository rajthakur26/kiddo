/**
 * BannerHero.tsx
 * Full-width promotional hero card. Pure presentational block; forwards its
 * server-bound action to the dispatcher on press.
 */
import React from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BannerHeroNode, BlockProps } from '../../types/schema';
import { useTheme } from '../../theme/ThemeContext';

function BannerHeroBase({ node, onAction }: BlockProps<BannerHeroNode>) {
  const theme = useTheme();
  return (
    <Pressable onPress={() => onAction(node.action)} style={styles.wrap}>
      <ImageBackground
        source={{ uri: node.image }}
        style={styles.bg}
        imageStyle={styles.bgImage}
      >
        <View style={[styles.overlay, { backgroundColor: theme.primary + 'CC' }]}>
          <Text style={styles.title}>{node.title}</Text>
          {!!node.subtitle && <Text style={styles.subtitle}>{node.subtitle}</Text>}
        </View>
      </ImageBackground>
    </Pressable>
  );
}

export const BannerHero = React.memo(BannerHeroBase);

const styles = StyleSheet.create({
  wrap: { marginHorizontal: 12, marginVertical: 8 },
  bg: { width: '100%', height: 170, justifyContent: 'flex-end' },
  bgImage: { borderRadius: 16 },
  overlay: { padding: 14, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
  title: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  subtitle: { color: '#FFF', fontSize: 13, marginTop: 2, opacity: 0.95 },
});
