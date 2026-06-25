/**
 * ThemeContext.tsx
 * ----------------------------------------------------------------------------
 * Over-The-Air theming. The theme matrix arrives inside the payload and is
 * injected here, wrapping the root engine node. Any nested component samples it
 * via `useTheme()` to re-skin instantly — no App Store / Play Store release.
 *
 * When a live campaign is active, its theme overrides the default payload theme
 * (see HomeScreen). Because only the Provider's `value` changes, the visual
 * shift is instantaneous and binary-free.
 * ----------------------------------------------------------------------------
 */
import React, { createContext, useContext, useMemo } from 'react';
import type { Theme } from '../types/schema';

/** Defaults guarantee every optional accent resolves to a real color. */
const DEFAULTS: Required<Theme> = {
  primary: '#FF9933',
  background: '#FFF5E6',
  surface: '#FFFFFF',
  text: '#1A1A1A',
  muted: '#8A8A8A',
};

const ThemeContext = createContext<Required<Theme>>(DEFAULTS);

export const ThemeProvider: React.FC<{ theme: Theme; children: React.ReactNode }> = ({
  theme,
  children,
}) => {
  // Merge incoming theme over defaults so partial themes never break skins.
  const value = useMemo<Required<Theme>>(() => ({ ...DEFAULTS, ...theme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): Required<Theme> => useContext(ThemeContext);
