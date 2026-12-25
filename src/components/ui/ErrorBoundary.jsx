import { Component } from 'react';

/**
 * 안쪽에서 오류가 나거나 나눠 받는 파일을 못 받아도 나머지 화면은 남긴다.
 *
 * @extends {Component<{fallback?: React.ReactNode, onError?: () => void, children: React.ReactNode}>}
 */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn('[app] 화면을 그리지 못했습니다', error);
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
