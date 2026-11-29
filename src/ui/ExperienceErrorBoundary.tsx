import { Component, type ErrorInfo, type ReactNode } from 'react';
import StaticStory from '../fallback/StaticStory';

type Props = { children: ReactNode };
type State = { failed: boolean };

/** Keeps the product story readable if a runtime/rendering error escapes the 3D experience. */
export default class ExperienceErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[halo] 3D experience failed; showing the static story.', error, info.componentStack);
    }
  }

  private retry = () => this.setState({ failed: false });

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div id="main-content">
        <div className="runtime-fallback" role="status" aria-live="polite">
          <p>The interactive 3D experience could not be displayed. The complete story is available below.</p>
          <button type="button" onClick={this.retry}>Try the 3D experience again</button>
        </div>
        <StaticStory />
      </div>
    );
  }
}
