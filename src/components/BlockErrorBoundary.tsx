/**
 * BlockErrorBoundary.tsx
 * ----------------------------------------------------------------------------
 * Fault isolation per feed row. If a single block throws while rendering
 * (corrupt metadata, unexpected attribute shape, etc.), the boundary catches
 * it and renders nothing for that one row — "isolating faults beautifully"
 * without taking down the surrounding feed.
 * ----------------------------------------------------------------------------
 */
import React from 'react';

interface Props {
  nodeId: string;
  nodeType: string;
  children: React.ReactNode;
}
interface State {
  hasError: boolean;
}

export class BlockErrorBoundary extends React.Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    if (__DEV__) {
      console.warn(
        `[BlockErrorBoundary] "${this.props.nodeType}" (#${this.props.nodeId}) failed: ${error.message}`
      );
    }
    // In production this is where you'd ping Sentry/Crashlytics.
  }

  override render(): React.ReactNode {
    if (this.state.hasError) return null; // drop the broken row only
    return this.props.children;
  }
}
