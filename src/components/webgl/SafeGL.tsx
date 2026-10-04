import { Component, Suspense, type ReactNode } from "react";

/** Keeps a WebGL failure from taking down the page: the section simply renders without its canvas. */
export class SafeGL extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[webgl] disabled for this section:", error);
  }
  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}
