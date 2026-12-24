import { Component } from 'react';

/** 지도 SDK가 중간에 멈춰도 일정 화면까지 사라지지 않게 막는다. */
export default class MapBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn('[map] 지도를 그리지 못했습니다', error);
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
