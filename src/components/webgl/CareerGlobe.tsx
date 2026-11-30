import { useEffect, useRef } from "react";
import * as THREE from "three";
import ThreeGlobe from "three-globe";
import countries from "../../data/globe.json";
import { useWebGL } from "./useWebGL";

/**
 * Career globe — country hexes, atmosphere, and arcs from home to each workplace.
 * Turns to face the active role.
 */

export interface GlobeStop {
  id: string;
  lng: number;
  lat: number;
  /** short place name drawn on the globe */
  label: string;
  remote?: boolean;
}

const DEG = Math.PI / 180;
const ARC_COLORS = ["#4ade80", "#86efac", "#bef264", "#22c55e"];

type Feature = { properties?: { ADMIN?: string; ISO_A2?: string } };
const land = (countries as { features: Feature[] }).features.filter((f) => f.properties?.ISO_A2 !== "AQ" && f.properties?.ADMIN !== "Antarctica");

const landColor = (feat: object) => {
  const name = (feat as Feature).properties?.ADMIN ?? "";
  if (name === "Philippines") return "rgba(190, 242, 100, 0.95)";
  if (name === "Australia" || name === "Trinidad and Tobago") return "rgba(74, 222, 128, 0.82)";
  return "rgba(134, 239, 172, 0.38)";
};

const shortest = (from: number, to: number) => {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return from + d;
};

type Arc = {
  id: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  arcAlt: number;
  color: string;
  order: number;
};

export default function CareerGlobe({ stops, home, active }: { stops: GlobeStop[]; home: { lng: number; lat: number }; active: string | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useWebGL(
    canvasRef,
    (renderer, width, height) => {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 1, 2000);

      const tilt = new THREE.Group();
      const spin = new THREE.Group();
      scene.add(tilt);
      tilt.add(spin);

      const globe = new ThreeGlobe({ waitForGlobeReady: true, animateIn: false });
      // One arc from Santo Tomas to each workplace that is actually somewhere else.
      // Same-town roles (DILG and LGU at the municipal hall) share the home pin.
      const seen = new Set<string>();
      const arcs: Arc[] = stops.flatMap((s, i) => {
        const dist = Math.hypot(s.lat - home.lat, s.lng - home.lng);
        const key = `${s.lat.toFixed(2)},${s.lng.toFixed(2)}`;
        if (dist < 0.08 || seen.has(key)) return [];
        seen.add(key);
        return [
          {
            id: s.id,
            startLat: home.lat,
            startLng: home.lng,
            endLat: s.lat,
            endLng: s.lng,
            arcAlt: Math.min(0.42, Math.max(0.16, 0.1 + dist / 220)),
            color: ARC_COLORS[i % ARC_COLORS.length],
            order: i + 1,
          },
        ];
      });

      const points = [
        { lat: home.lat, lng: home.lng, color: "#ecfccb", radius: 0.55 },
        ...stops.map((s) => ({ lat: s.lat, lng: s.lng, color: "#bbf7d0", radius: 0.4 })),
      ];

      globe
        .hexPolygonsData(land)
        .hexPolygonResolution(3)
        .hexPolygonMargin(0.48)
        .hexPolygonUseDots(true)
        .hexPolygonColor(landColor)
        .hexPolygonAltitude(0.014)
        .showAtmosphere(true)
        .atmosphereColor("#bbf7d0")
        .atmosphereAltitude(0.16)
        .arcsData(arcs)
        .arcStartLat((d) => (d as Arc).startLat)
        .arcStartLng((d) => (d as Arc).startLng)
        .arcEndLat((d) => (d as Arc).endLat)
        .arcEndLng((d) => (d as Arc).endLng)
        .arcAltitude((d) => (d as Arc).arcAlt)
        .arcColor((d: object) => {
          const arc = d as Arc;
          return arc.id === activeRef.current ? ["#ffffff", "#bef264"] : ["#bbf7d0", "#4ade80"];
        })
        .arcStroke(1.45)
        .arcDashLength(0.5)
        .arcDashGap(1.35)
        .arcDashInitialGap((d) => (d as Arc).order * 0.4)
        .arcDashAnimateTime(1600)
        .pointsData(points)
        .pointLat((d) => (d as { lat: number }).lat)
        .pointLng((d) => (d as { lng: number }).lng)
        .pointColor((d) => (d as { color: string }).color)
        .pointAltitude(0.025)
        .pointRadius((d) => (d as { radius: number }).radius)
        .ringsData([{ lat: home.lat, lng: home.lng }])
        .ringColor(() => "#ecfccb")
        .ringMaxRadius(4.2)
        .ringPropagationSpeed(2.4)
        .ringRepeatPeriod(1100);

      const material = globe.globeMaterial() as THREE.MeshPhongMaterial;
      material.color = new THREE.Color("#041f12");
      material.emissive = new THREE.Color("#15803d");
      material.emissiveIntensity = 0.72;
      material.shininess = 28;
      spin.add(globe);

      scene.add(new THREE.AmbientLight("#d9f99d", 1.35));
      const key = new THREE.DirectionalLight("#ffffff", 2.1);
      key.position.set(-180, 120, 380);
      scene.add(key);
      const fill = new THREE.DirectionalLight("#4ade80", 1.15);
      fill.position.set(200, 240, 40);
      scene.add(fill);
      const rim = new THREE.PointLight("#bef264", 28, 780);
      rim.position.set(-140, 30, 240);
      scene.add(rim);

      const stars = new THREE.BufferGeometry();
      const starPos = new Float32Array(160 * 3);
      for (let i = 0; i < 160; i++) {
        const r = 260 + Math.random() * 180;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
        starPos[i * 3 + 2] = r * Math.cos(phi);
      }
      stars.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
      const starField = new THREE.Points(
        stars,
        new THREE.PointsMaterial({ color: "#ecfccb", size: 1.15, transparent: true, opacity: 0.42, sizeAttenuation: true, depthWrite: false }),
      );
      scene.add(starField);

      const fitZ = (w: number, h: number) => {
        const vFov = 40 * DEG;
        const hFov = 2 * Math.atan(Math.tan(vFov / 2) * (w / h));
        const radius = 122;
        // A little closer than a full fit — still the whole globe, just larger in the card.
        return Math.max(radius / Math.tan(vFov / 2), radius / Math.tan(hFov / 2)) * 1.35;
      };

      let fit = fitZ(width, height);
      camera.position.z = fit;
      tilt.position.y = 0;

      const labelLayer = renderer.domElement.parentElement?.querySelector<HTMLElement>("[data-globe-labels]");
      type Pin = { lat: number; lng: number; name: string; ids: string[]; el: HTMLDivElement };
      const pins: Pin[] = [];
      if (labelLayer) {
        const byName = new Map<string, Pin>();
        const add = (id: string, lat: number, lng: number, name: string) => {
          const existing = byName.get(name);
          if (existing) {
            existing.ids.push(id);
            return;
          }
          const el = document.createElement("div");
          el.innerHTML = `<span style="display:inline-block;width:7px;height:7px;margin-right:7px;border-radius:99px;background:#bef264;box-shadow:0 0 10px #4ade80;vertical-align:1px"></span>${name}`;
          const nudge =
            name === "Tuguegarao"
              ? "translate(calc(-100% - 14px), -6px)"
              : name === "Makati"
                ? "translate(14px, 8px)"
                : name === "Santo Tomas"
                  ? "translate(-50%, -36px)"
                  : "translate(-50%, -32px)";
          el.style.cssText = `position:absolute;left:0;top:0;transform:${nudge};display:flex;align-items:center;white-space:nowrap;pointer-events:none;font:600 13px/1 Inter,sans-serif;letter-spacing:.01em;color:#f7fee7;background:linear-gradient(180deg,rgba(8,28,16,.92),rgba(4,12,8,.82));border:1px solid rgba(190,242,100,.75);border-radius:999px;padding:6px 11px 6px 9px;box-shadow:0 10px 28px rgba(0,0,0,.45),0 0 0 4px rgba(34,197,94,.14);`;
          labelLayer.appendChild(el);
          const pin: Pin = { lat, lng, name, ids: [id], el };
          byName.set(name, pin);
          pins.push(pin);
        };
        stops.forEach((s) => add(s.id, s.lat, s.lng, s.label));
      }

      const tmp = new THREE.Vector3();
      const globePos = new THREE.Vector3();
      const camPos = new THREE.Vector3();

      const pointer = { x: 0, y: 0 };
      const onPointer = (e: PointerEvent) => {
        const r = renderer.domElement.getBoundingClientRect();
        if (!r.width || !r.height) return;
        pointer.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        pointer.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      const rot = { x: home.lat * DEG, y: -home.lng * DEG - 0.7 };
      let shown: string | null = null;

      return {
        update(dt, time) {
          const id = activeRef.current;
          const stop = stops.find((s) => s.id === id);
          const focus = stop ?? { lat: home.lat, lng: home.lng };
          if (id !== shown) {
            shown = id;
            const pin = id ? [{ lat: focus.lat, lng: focus.lng }] : [];
            globe.ringsData(pin);
            globe.pointsData(pin.map((p) => ({ ...p, color: "#f7fee7", radius: 0.78 })));
            globe.arcsData(id ? arcs.filter((arc) => arc.id === id) : []);
          }

          const targetY = -focus.lng * DEG + Math.sin(time * 0.28) * 0.05;
          const targetX = focus.lat * DEG;
          const k = 1 - Math.exp(-dt * 2.4);
          rot.y += (shortest(rot.y, targetY) - rot.y) * k;
          rot.x += (targetX - rot.x) * k;
          spin.rotation.y = rot.y + pointer.x * 0.08;
          tilt.rotation.x = rot.x + pointer.y * 0.05;
          camera.position.z = fit;

          globe.getWorldPosition(globePos);
          camera.getWorldPosition(camPos);
          const w = renderer.domElement.clientWidth;
          const h = renderer.domElement.clientHeight;
          pins.forEach((pin) => {
            const on = Boolean(id && pin.ids.includes(id));
            if (!on) {
              pin.el.style.opacity = "0";
              return;
            }
            const c = globe.getCoords(pin.lat, pin.lng, 0.03);
            tmp.set(c.x, c.y, c.z);
            globe.localToWorld(tmp);
            const facing = tmp.clone().sub(globePos).normalize().dot(camPos.clone().sub(tmp).normalize());
            if (facing < 0.2) {
              pin.el.style.opacity = "0";
              return;
            }
            const ndc = tmp.clone().project(camera);
            pin.el.style.opacity = "1";
            pin.el.style.left = `${(ndc.x * 0.5 + 0.5) * w}px`;
            pin.el.style.top = `${(-ndc.y * 0.5 + 0.5) * h}px`;
          });

          renderer.render(scene, camera);
        },
        resize(w, h) {
          fit = fitZ(w, h);
          camera.position.z = fit;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        },
        dispose() {
          window.removeEventListener("pointermove", onPointer);
          pins.forEach((pin) => pin.el.remove());
          stars.dispose();
          starField.material.dispose();
          scene.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            mesh.geometry?.dispose?.();
            const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
            (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((m) => m.dispose());
          });
        },
      };
    },
    [],
  );

  return (
    <div className="absolute inset-0">
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
      <div data-globe-labels className="pointer-events-none absolute inset-0 overflow-hidden" />
    </div>
  );
}
