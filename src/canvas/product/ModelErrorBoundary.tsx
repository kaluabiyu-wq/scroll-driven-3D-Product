import { Component, type ErrorInfo, type ReactNode } from 'react';

/** Keeps an optional third-party GLB failure from taking down the entire 3D story. */
type Props = { children: ReactNode; fallback: ReactNode };
type State = { failed: boolean };

export default class ModelErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[model] GLB could not be loaded; using procedural headphones instead.', error, info.componentStack);
    }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
