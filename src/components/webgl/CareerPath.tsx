import type { MotionValue } from "framer-motion";
import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { cssColor, useWebGL } from "./useWebGL";

/**
 * A glowing path through 3D space with one "station" per role.
 * The camera travels along it as `progress` goes 0 → 1; HTML labels passed in
 * `labelRefs` are pinned to each station every frame.
 */
export default function CareerPath({
  count,
  progress,
  labelRefs,
}: {
  count: number;
  progress: MotionValue<number>;
  labelRefs: MutableRefObject<(HTMLElement | null)[]>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useWebGL(
    canvasRef,
    (renderer, w, h) => {
      const scene = new THREE.Scene();
      const bg = cssColor("--color-bg", "#f6f8f5");
      scene.fog = new THREE.Fog(bg, 8, 30);
      const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 80);

      const green = new THREE.Color("#22c55e");
      const greenDark = new THREE.Color("#15803d");
      const dark = document.documentElement.classList.contains("dark");

      /* ---------- path ---------- */
      const GAP = 7;
      const stations: THREE.Vector3[] = [];
      for (let i = 0; i < count; i++) stations.push(new THREE.Vector3(Math.sin(i * 1.25) * 2.6, 0, -i * GAP));
      const pts = [new THREE.Vector3(0, 0, GAP * 1.2), ...stations, new THREE.Vector3(0, 0, -(count - 1) * GAP - GAP * 1.5)];
      const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);

      const disposables: { dispose(): void }[] = [];
      const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

      const line = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 600, 0.035, 8, false)),
        track(new THREE.MeshBasicMaterial({ color: green })),
      );
      scene.add(line);
      const road = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 300, 0.42, 12, false)),
        track(new THREE.MeshBasicMaterial({ color: green, transparent: true, opacity: dark ? 0.08 : 0.1, depthWrite: false })),
      );
      road.scale.y = 0.08;
      scene.add(road);

      // floor grid
      const grid = new THREE.GridHelper(120, 120, greenDark, greenDark);
      const gridMat = grid.material as THREE.LineBasicMaterial;
      gridMat.transparent = true;
      gridMat.opacity = dark ? 0.12 : 0.16;
      grid.position.set(0, -0.6, -(count * GAP) / 2);
      scene.add(grid);
      track(grid.geometry);
      track(gridMat);

      /* ---------- stations ---------- */
      const stationU: number[] = [];
      const samples = 2000;
      stations.forEach((s) => {
        let best = 0;
        let bestD = Infinity;
        for (let k = 0; k <= samples; k++) {
          const d = curve.getPointAt(k / samples).distanceToSquared(s);
          if (d < bestD) {
            bestD = d;
            best = k / samples;
          }
        }
        stationU.push(best);
      });

      const discGeo = track(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 48));
      const ringGeo = track(new THREE.TorusGeometry(1.05, 0.025, 8, 80));
      const beamGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 2.6, 6));
      const orbGeo = track(new THREE.IcosahedronGeometry(0.16, 2));
      const discMat = track(new THREE.MeshStandardMaterial({ color: dark ? 0x0e1512 : 0xffffff, roughness: 0.35, metalness: 0.1 }));
      const ringMat = track(new THREE.MeshBasicMaterial({ color: green }));
      const beamMat = track(new THREE.MeshBasicMaterial({ color: green, transparent: true, opacity: 0.5 }));
      const orbMat = track(new THREE.MeshStandardMaterial({ color: green, emissive: green, emissiveIntensity: 0.6, roughness: 0.3 }));

      const stationObjs = stations.map((s) => {
        const g = new THREE.Group();
        g.position.copy(s);
        const disc = new THREE.Mesh(discGeo, discMat);
        disc.position.y = -0.5;
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.47;
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = 0.8;
        const orb = new THREE.Mesh(orbGeo, orbMat);
        orb.position.y = 2.15;
        g.add(disc, ring, beam, orb);
        scene.add(g);
        return { g, ring, orb };
      });

      scene.add(new THREE.HemisphereLight(0xffffff, dark ? 0x06120b : 0xd9f2e1, dark ? 1.2 : 2.2));
      const sun = new THREE.DirectionalLight(0xffffff, 1.2);
      sun.position.set(4, 8, 6);
      scene.add(sun);

      /* ---------- flowing particles along the path ---------- */
      const flowCount = 160;
      const flowGeo = track(new THREE.BufferGeometry());
      const flowPos = new Float32Array(flowCount * 3);
      const flowOffset = Array.from({ length: flowCount }, () => Math.random());
      flowGeo.setAttribute("position", new THREE.BufferAttribute(flowPos, 3));
      const flow = new THREE.Points(
        flowGeo,
        track(new THREE.PointsMaterial({ color: green, size: 0.07, transparent: true, opacity: 0.9, depthWrite: false })),
      );
      scene.add(flow);

      // ambient dust
      const dustGeo = track(new THREE.BufferGeometry());
      const dust = new Float32Array(500 * 3);
      for (let i = 0; i < 500; i++) {
        dust[i * 3] = (Math.random() - 0.5) * 30;
        dust[i * 3 + 1] = Math.random() * 8 - 1;
        dust[i * 3 + 2] = GAP - Math.random() * (count + 2) * GAP;
      }
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dust, 3));
      scene.add(
        new THREE.Points(dustGeo, track(new THREE.PointsMaterial({ color: greenDark, size: 0.04, transparent: true, opacity: 0.5, depthWrite: false }))),
      );

      /* ---------- camera rig ---------- */
      const uStart = Math.max(0, stationU[0] - 0.035);
      const uEnd = stationU[stationU.length - 1];
      let camU = uStart;
      const camPos = new THREE.Vector3();
      const look = new THREE.Vector3();
      const tmp = new THREE.Vector3();
      const mouse = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      let width = w;
      let height = h;

      return {
        resize(nw, nh) {
          width = nw;
          height = nh;
          camera.aspect = nw / nh;
          camera.fov = camera.aspect < 0.8 ? 62 : 50;
          camera.updateProjectionMatrix();
        },
        update(dt, time) {
          const target = uStart + (uEnd - uStart) * progress.get();
          camU += (target - camU) * Math.min(1, dt * 3.5);
          const back = Math.max(0, camU - 0.045);
          curve.getPointAt(back, camPos);
          camPos.y += 2.1;
          camPos.x += mouse.x * 0.6;
          camera.position.lerp(camPos, Math.min(1, dt * 6));
          curve.getPointAt(Math.min(1, camU + 0.02), look);
          look.y += 0.6 - mouse.y * 0.3;
          camera.lookAt(look);

          // stations: the nearest one lights up
          let nearest = 0;
          let nd = Infinity;
          stationU.forEach((u, i) => {
            const d = Math.abs(u - camU - 0.0);
            if (d < nd) {
              nd = d;
              nearest = i;
            }
          });
          stationObjs.forEach((s, i) => {
            const active = i === nearest;
            const k = Math.min(1, dt * 6);
            const sc = s.ring.scale.x + ((active ? 1.25 : 1) - s.ring.scale.x) * k;
            s.ring.scale.setScalar(sc);
            s.ring.rotation.z = time * (active ? 1.2 : 0.3);
            s.orb.position.y = 2.15 + Math.sin(time * 2 + i) * 0.12;
            // shrink anything the camera is about to fly through so it never fills the screen
            const near = Math.max(0, Math.min(1, (camera.position.distanceTo(s.g.position) - 2.5) / 3));
            s.orb.scale.setScalar((active ? 1.4 : 1) * near);
            s.ring.visible = near > 0.05;
          });

          // particles flowing forward along the path
          for (let i = 0; i < flowCount; i++) {
            const u = (flowOffset[i] + time * 0.012) % 1;
            curve.getPointAt(u, tmp);
            flowPos[i * 3] = tmp.x + Math.sin(i * 12.9) * 0.15;
            flowPos[i * 3 + 1] = tmp.y + 0.05 + Math.cos(i * 4.1) * 0.08;
            flowPos[i * 3 + 2] = tmp.z;
          }
          flowGeo.attributes.position.needsUpdate = true;

          renderer.render(scene, camera);

          // pin HTML labels above each station
          stationObjs.forEach((s, i) => {
            const el = labelRefs.current[i];
            if (!el) return;
            tmp.copy(s.g.position);
            tmp.y += 2.6;
            const dist = camera.position.distanceTo(s.g.position);
            tmp.project(camera);
            const behind = tmp.z > 1;
            const x = (tmp.x * 0.5 + 0.5) * width;
            const y = (-tmp.y * 0.5 + 0.5) * height;
            // hide labels that drift up into the section heading
            const clearOfHeader = Math.max(0, Math.min(1, (y - height * 0.26) / (height * 0.08)));
            const fade = behind ? 0 : Math.max(0, Math.min(1, (26 - dist) / 10)) * Math.min(1, dist / 3) * clearOfHeader;
            const scale = Math.max(0.55, Math.min(1.15, 9 / dist));
            el.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px) scale(${scale})`;
            el.style.opacity = fade.toFixed(3);
            el.style.zIndex = String(Math.round(1000 - dist * 10));
            el.dataset.active = i === nearest ? "true" : "false";
          });
        },
        dispose() {
          window.removeEventListener("pointermove", onMove);
          disposables.forEach((d) => d.dispose());
        },
      };
    },
    [count],
  );

  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />;
}
