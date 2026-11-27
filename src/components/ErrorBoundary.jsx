import { Component } from 'react';
import ErrorState from './ErrorState';

// Catches render errors (including failed lazy chunks) so one broken route or chart
// doesn't take down the whole app. `resetKey` changing (e.g. a new route) clears the error.
export default class ErrorBoundary extends Component {
  state = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    if (props.resetKey !== state.resetKey) return { error: null, resetKey: props.resetKey };
    return null;
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) console.error('ErrorBoundary caught', error, info.componentStack);
  }

  handleRetry = () => {
    this.props.onReset?.();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <ErrorState
        title={this.props.title ?? 'Something went wrong'}
        message="This part of the page failed to load."
        onRetry={this.handleRetry}
      />
    );
  }
}
