import { useEffect, useRef } from "react";
import * as THREE from "three";
import { isIntroDone } from "../../lib/intro";
import { getScrollVelocity, prefersReducedMotion } from "../../lib/scroll";
import { blobFragment, blobVertex, pointsFragment, pointsVertex } from "./shaders";

/**
 * Fixed, full-screen WebGL layer behind the page.
 * A noise-displaced, iridescent green "blob" travels between keyframes as each
 * section scrolls into view; particles and orbit rings add depth.
 */

interface Pose {
  x: number;
  y: number;
  s: number;
  amp: number;
  spin: number;
  /** canvas opacity — kept lower where text sits on top */
  o: number;
}

const SECTION_POSES: Record<string, Pose> = {
  home: { x: 1.95, y: 0.05, s: 1.1, amp: 0.26, spin: 0, o: 1 },
  about: { x: -2.6, y: 1.15, s: 0.5, amp: 0.36, spin: 1.2, o: 0 },
  experience: { x: 2.7, y: -1.2, s: 0.45, amp: 0.22, spin: 2.4, o: 0 },
  projects: { x: 2.55, y: 1.15, s: 0.42, amp: 0.3, spin: 3.6, o: 0 },
  skills: { x: -2.7, y: -1.25, s: 0.5, amp: 0.34, spin: 4.8, o: 0.5 },
  workflow: { x: 2.5, y: 1.0, s: 0.55, amp: 0.26, spin: 6, o: 0.6 },
  services: { x: 3.0, y: 1.75, s: 0.5, amp: 0.3, spin: 6.6, o: 0.55 },
  contact: { x: 0, y: 0.15, s: 1.0, amp: 0.42, spin: 7.2, o: 0.95 },
  footer: { x: 2.6, y: 1.25, s: 0.35, amp: 0.3, spin: 8.4, o: 0.5 },
};
const ORDER = Object.keys(SECTION_POSES);

const PALETTE = {
  light: { a: "#1fb855", b: "#bbf7d0", c: "#fbfff5", points: "#16a34a", ring: "#22c55e" },
  dark: { a: "#064e3b", b: "#22c55e", c: "#bef264", points: "#4ade80", ring: "#4ade80" },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

export default function Scene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // no WebGL — page still works with CSS background
    }

    const reduceMotion = prefersReducedMotion();
    const isMobile = () => window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    const group = new THREE.Group();
    scene.add(group);

    /* ---------- blob ---------- */
    const blobGeo = new THREE.IcosahedronGeometry(1, isMobile() ? 32 : 48);
    const blobMat = new THREE.ShaderMaterial({
      vertexShader: blobVertex,
      fragmentShader: blobFragment,
      uniforms: {
        uTime: { value: 0 },
        uAmp: { value: 0.26 },
        uFreq: { value: 1.15 },
        uColorA: { value: new THREE.Color(PALETTE.light.a) },
        uColorB: { value: new THREE.Color(PALETTE.light.b) },
        uColorC: { value: new THREE.Color(PALETTE.light.c) },
        uDark: { value: 0 },
      },
    });
    const blob = new THREE.Mesh(blobGeo, blobMat);
    group.add(blob);

    /* ---------- orbit rings ---------- */
    const ringMat = new THREE.MeshBasicMaterial({
      color: PALETTE.light.ring,
      transparent: true,
      opacity: 0.4,
    });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.0045, 8, 220), ringMat);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.003, 8, 220), ringMat);
    ringA.rotation.set(1.2, 0.3, 0);
    ringB.rotation.set(1.9, -0.5, 0.4);
    group.add(ringA, ringB);

    // small satellite sphere riding ring A
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 24, 24),
      new THREE.MeshBasicMaterial({ color: PALETTE.light.ring }),
    );
    group.add(moon);

    /* ---------- particles ---------- */
    const count = isMobile() ? 380 : 900;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.random() * 5.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.6;
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi) - 2;
      scales[i] = 0.3 + Math.random() * 1.2;
    }
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pointsGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    const pointsMat = new THREE.ShaderMaterial({
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uColor: { value: new THREE.Color(PALETTE.light.points) },
        uOpacity: { value: 0.55 },
      },
    });
    const points = new THREE.Points(pointsGeo, pointsMat);
    scene.add(points);

    /* ---------- theme ---------- */
    const target = {
      a: new THREE.Color(),
      b: new THREE.Color(),
      c: new THREE.Color(),
      points: new THREE.Color(),
      ring: new THREE.Color(),
      dark: 0,
    };
    const applyTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      const p = dark ? PALETTE.dark : PALETTE.light;
      target.a.set(p.a);
      target.b.set(p.b);
      target.c.set(p.c);
      target.points.set(p.points);
      target.ring.set(p.ring);
      target.dark = dark ? 1 : 0;
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    /* ---------- section keyframes ---------- */
    let starts: { id: string; top: number }[] = [];
    const measure = () => {
      starts = ORDER.map((id) => {
        const el = document.getElementById(id);
        return { id, top: el ? el.getBoundingClientRect().top + window.scrollY : Infinity };
      })
        .filter((s) => Number.isFinite(s.top))
        .sort((a, b) => a.top - b.top);
    };

    const poseAt = (scrollY: number, vh: number): Pose => {
      if (!starts.length) return SECTION_POSES.home;
      let i = 0;
      // Advance only after the blend finishes. Advancing at its start skips
      // the hero pose when About begins exactly one viewport below Home.
      while (i < starts.length - 1 && scrollY >= starts[i + 1].top - vh * 0.35) i++;
      const cur = SECTION_POSES[starts[i].id];
      const next = starts[i + 1] ? SECTION_POSES[starts[i + 1].id] : cur;
      if (!starts[i + 1]) return cur;
      // transition while the next section travels from the bottom of the viewport to ~35% up
      const begin = starts[i + 1].top - vh;
      const t = smooth(Math.min(1, Math.max(0, (scrollY - begin) / (vh * 0.65))));
      if (scrollY < begin) return cur;
      return {
        x: lerp(cur.x, next.x, t),
        y: lerp(cur.y, next.y, t),
        s: lerp(cur.s, next.s, t),
        amp: lerp(cur.amp, next.amp, t),
        spin: lerp(cur.spin, next.spin, t),
        o: lerp(cur.o, next.o, t),
      };
    };

    /* ---------- sizing ---------- */
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      measure();
    };
    resize();
    window.addEventListener("resize", resize);
    const bodyObserver = new ResizeObserver(() => measure());
    bodyObserver.observe(document.body);

    /* ---------- input ---------- */
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    /* ---------- loop ---------- */
    let last = performance.now();
    const live = { x: SECTION_POSES.home.x, y: 0, s: 0.0, amp: 0.26, spin: 0, vel: 0, o: 1 };
    let frame = 0;
    let time = 0;

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (document.hidden) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduceMotion) time += dt;

      const vh = window.innerHeight;
      const mobile = window.innerWidth < 768;
      const aspect = window.innerWidth / vh;
      const pose = poseAt(window.scrollY, vh);
      // phones: park the blob in the top-right corner so it never sits under text,
      // except in Contact where it frames the call-to-action
      const nearContact = pose.s > 0.9 && Math.abs(pose.x) < 0.5;
      const xScale = Math.min(1, aspect / 1.65);
      const tx = mobile ? (nearContact ? 0 : 0.88) : pose.x * xScale;
      const ty = mobile ? (nearContact ? -0.15 : 1.78) : pose.y;
      const ts = mobile ? (nearContact ? 0.85 : 0.38) : pose.s;

      const k = 1 - Math.pow(0.0015, dt); // frame-rate independent easing
      live.x = lerp(live.x, tx, k);
      live.y = lerp(live.y, ty, k);
      live.s = lerp(live.s, isIntroDone() ? ts : 0, k * 0.9); // grows in once the splash lifts
      live.spin = lerp(live.spin, pose.spin, k);
      live.o = lerp(live.o, mobile ? Math.min(pose.o, 0.85) : pose.o, k);
      canvas.style.opacity = live.o.toFixed(3);
      const v = Math.min(Math.abs(getScrollVelocity()), 60);
      live.vel = lerp(live.vel, v, 0.08);
      live.amp = lerp(live.amp, pose.amp + live.vel * 0.006, k);

      mouse.sx = lerp(mouse.sx, mouse.x, 0.05);
      mouse.sy = lerp(mouse.sy, mouse.y, 0.05);

      group.position.set(live.x, live.y, 0);
      group.scale.setScalar(live.s);
      blob.rotation.y = time * 0.12 + live.spin + mouse.sx * 0.35;
      blob.rotation.x = time * 0.05 + mouse.sy * 0.25;

      ringA.rotation.z = time * 0.18 + live.spin * 0.4;
      ringB.rotation.z = -time * 0.12 - live.spin * 0.3;
      const ang = time * 0.6 + live.spin;
      const ringPos = new THREE.Vector3(Math.cos(ang) * 1.75, Math.sin(ang) * 1.75, 0).applyEuler(ringA.rotation);
      moon.position.copy(ringPos);

      points.rotation.y = time * 0.02 + window.scrollY * 0.00012;
      points.rotation.x = window.scrollY * 0.00005;
      points.position.y = window.scrollY * 0.0004;

      camera.position.x = lerp(camera.position.x, mouse.sx * 0.35, 0.05);
      camera.position.y = lerp(camera.position.y, -mouse.sy * 0.25, 0.05);
      camera.lookAt(0, 0, 0);

      const u = blobMat.uniforms;
      u.uTime.value = time;
      u.uAmp.value = live.amp;
      (u.uColorA.value as THREE.Color).lerp(target.a, 0.06);
      (u.uColorB.value as THREE.Color).lerp(target.b, 0.06);
      (u.uColorC.value as THREE.Color).lerp(target.c, 0.06);
      u.uDark.value = lerp(u.uDark.value as number, target.dark, 0.06);
      (pointsMat.uniforms.uColor.value as THREE.Color).lerp(target.points, 0.06);
      pointsMat.uniforms.uTime.value = time;
      ringMat.color.lerp(target.ring, 0.06);
      (moon.material as THREE.MeshBasicMaterial).color.copy(ringMat.color);


      // nothing to draw while a section with its own WebGL scene is on screen
      if (live.o > 0.01) renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      bodyObserver.disconnect();
      themeObserver.disconnect();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
    };
  }, []);

  return (
    // the entrance animation lives on the wrapper so it never overrides the canvas's
    // per-section opacity (CSS animations beat inline styles)
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 animate-[scene-in_1.6s_cubic-bezier(0.16,1,0.3,1)_both]">
      <canvas ref={canvasRef} className="h-[100lvh] w-full" data-scene />
    </div>
  );
}
