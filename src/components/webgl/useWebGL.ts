import { useEffect, type RefObject } from "react";
import * as THREE from "three";

export interface GLApp {
  /** called every visible frame */
  update(dt: number, time: number): void;
  resize?(width: number, height: number): void;
  dispose?(): void;
}

/**
 * Owns a WebGLRenderer on `canvasRef`: sizing to the parent, pausing while the canvas is
 * off-screen or the tab is hidden, capping pixel ratio, and cleaning up.
 */
export function useWebGL(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  setup: (renderer: THREE.WebGLRenderer, width: number, height: number) => GLApp,
  deps: unknown[] = [],
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return; // WebGL unavailable: the section's HTML still works
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 1.75));
    renderer.setClearColor(0x000000, 0);

    const size = () => ({ w: Math.max(1, parent.clientWidth), h: Math.max(1, parent.clientHeight) });
    let { w, h } = size();
    renderer.setSize(w, h, false);
    const app = setup(renderer, w, h);
    app.resize?.(w, h);

    const ro = new ResizeObserver(() => {
      ({ w, h } = size());
      renderer.setSize(w, h, false);
      app.resize?.(w, h);
    });
    ro.observe(parent);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { rootMargin: "100px" });
    io.observe(canvas);

    let frame = 0;
    let last = performance.now();
    let time = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;
      time += dt;
      app.update(dt, time);
    };
    loop();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      app.dispose?.();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Read a CSS custom property as a THREE.Color (follows light/dark theme). */
export function cssColor(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new THREE.Color(v || fallback);
}
