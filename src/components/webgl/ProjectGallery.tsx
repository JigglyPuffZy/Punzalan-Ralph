import type { MotionValue } from "framer-motion";
import { useRef } from "react";
import * as THREE from "three";
import { getScrollVelocity } from "../../lib/scroll";
import { useWebGL } from "./useWebGL";

export interface GalleryItem {
  id: string;
  title: string;
  label: string;
  image?: string;
  accent: string;
  accentSecondary: string;
}

const vertex = /* glsl */ `
uniform float uVel;
uniform float uBend;
uniform float uHover;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  world.z -= world.x * world.x * uBend;                 // curved screen
  world.y += sin(uv.x * 3.14159) * uVel * 0.32;         // ripple with scroll speed
  world.z += sin(uv.y * 3.14159) * sin(uv.x * 3.14159) * uHover * 0.22; // bulge on hover
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const fragment = /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uSize;
uniform float uHover;
uniform float uDim;
uniform float uReveal;
varying vec2 vUv;
float sdRound(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main(){
  vec2 p = (vUv - 0.5) * uSize;
  float d = sdRound(p, uSize * 0.5, 0.14);
  float alpha = 1.0 - smoothstep(-0.006, 0.006, d);
  // top-to-bottom wipe when the gallery first appears
  alpha *= 1.0 - smoothstep(uReveal - 0.06, uReveal, 1.0 - vUv.y);
  vec2 uv = (vUv - 0.5) * (1.0 - 0.035 * uHover) + 0.5;
  vec3 col = texture2D(uTex, uv).rgb;
  float g = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(g), uDim * 0.65);
  col *= 1.0 - uDim * 0.12;
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;

/** Placeholder art for projects without a screenshot (e.g. video work). */
function placeholderTexture(item: GalleryItem) {
  const c = document.createElement("canvas");
  c.width = 960;
  c.height = 600;
  const ctx = c.getContext("2d")!;
  const second = item.accentSecondary === "#111827" ? "#0b1410" : item.accentSecondary;
  const g = ctx.createLinearGradient(0, 0, 960, 600);
  g.addColorStop(0, item.accent);
  g.addColorStop(1, second);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 960, 600);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  for (let x = 20; x < 960; x += 28) for (let y = 20; y < 600; y += 28) ctx.fillRect(x, y, 2, 2);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "600 26px Inter, system-ui, sans-serif";
  ctx.fillText(item.label.toUpperCase(), 56, 520);
  ctx.font = "600 64px 'Inter Tight', Inter, system-ui, sans-serif";
  ctx.fillText(item.title, 56, 470);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Horizontal WebGL gallery on a curved screen. Every screenshot is shown whole
 * (each plane takes its image's aspect ratio). Scroll moves it; hover bulges a
 * plane; click opens it.
 */
export default function ProjectGallery({
  items,
  progress,
  onActive,
  onHover,
  onOpen,
}: {
  items: GalleryItem[];
  progress: MotionValue<number>;
  onActive: (index: number) => void;
  onHover: (index: number | null) => void;
  onOpen: (index: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cbs = useRef({ onActive, onHover, onOpen });
  cbs.current = { onActive, onHover, onOpen };

  useWebGL(
    canvasRef,
    (renderer, w, h) => {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 60);
      camera.position.set(0, 0.1, 7);
      const group = new THREE.Group();
      scene.add(group);

      const H = 2.5;
      const GAP = 0.55;
      const geo = new THREE.PlaneGeometry(1, 1, 48, 24);
      const loader = new THREE.TextureLoader();
      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      const centers: number[] = [];
      const planes: { mesh: THREE.Mesh; mat: THREE.ShaderMaterial }[] = [];
      items.forEach((item) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: fragment,
          transparent: true,
          uniforms: {
            uTex: { value: null as THREE.Texture | null },
            uSize: { value: new THREE.Vector2(H * 1.6, H) },
            uVel: { value: 0 },
            uBend: { value: 0.028 },
            uHover: { value: 0 },
            uDim: { value: 0 },
            uReveal: { value: 0 },
          },
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.set(H * 1.6, H, 1);
        mesh.userData.aspect = 1.6;
        group.add(mesh);
        const setTexture = (tex: THREE.Texture) => {
          const img = tex.image as { width: number; height: number };
          const aspect = img.width / img.height;
          mesh.userData.aspect = aspect;
          mat.uniforms.uTex.value = tex;
          layout();
        };
        if (item.image) {
          loader.load(item.image, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = Math.min(8, maxAniso);
            setTexture(tex);
          });
        }
        planes.push({ mesh, mat });
        if (!item.image) setTexture(placeholderTexture(item));
      });

      function layout() {
        let x = 0;
        centers.length = 0;
        planes.forEach(({ mesh, mat }) => {
          const width = H * (mesh.userData.aspect as number);
          mesh.scale.set(width, H, 1);
          (mat.uniforms.uSize.value as THREE.Vector2).set(width, H);
          mesh.position.x = x + width / 2;
          centers.push(x + width / 2);
          x += width + GAP;
        });
      }
      layout();

      /* pointer */
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2(9, 9);
      let hovered: number | null = null;
      const canvas = canvasRef.current!;
      const onMove = (e: PointerEvent) => {
        const r = canvas.getBoundingClientRect();
        pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      };
      const onLeave = () => pointer.set(9, 9);
      const onClick = () => {
        if (hovered !== null) cbs.current.onOpen(hovered);
      };
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerleave", onLeave);
      canvas.addEventListener("click", onClick);

      let offset = 0;
      let vel = 0;
      let lastActive = -1;
      let reveal = 0;
      return {
        resize(nw, nh) {
          camera.aspect = nw / nh;
          camera.position.z = camera.aspect < 1.3 ? 8.5 : 7;
          camera.updateProjectionMatrix();
        },
        update(dt) {
          if (!centers.length) return;
          const first = centers[0];
          const last = centers[centers.length - 1];
          const target = first + (last - first) * progress.get();
          offset += (target - offset) * Math.min(1, dt * 5);
          group.position.x = -offset;
          vel += (Math.max(-40, Math.min(40, getScrollVelocity())) / 40 - vel) * Math.min(1, dt * 4);
          reveal = Math.min(1.1, reveal + dt * 0.9);

          // which plane is in the middle?
          let active = 0;
          let best = Infinity;
          centers.forEach((c, i) => {
            const d = Math.abs(c - offset);
            if (d < best) {
              best = d;
              active = i;
            }
          });
          if (active !== lastActive) {
            lastActive = active;
            cbs.current.onActive(active);
          }

          // hover
          raycaster.setFromCamera(pointer, camera);
          const hit = pointer.x > 5 ? [] : raycaster.intersectObjects(planes.map((p) => p.mesh));
          const now = hit.length ? planes.findIndex((p) => p.mesh === hit[0].object) : null;
          if (now !== hovered) {
            hovered = now;
            canvas.style.cursor = now === null ? "" : "pointer";
            canvas.parentElement!.dataset.cursor = now === null ? "" : "Open";
            if (now === null) delete canvas.parentElement!.dataset.cursor;
            cbs.current.onHover(now);
          }

          planes.forEach(({ mat }, i) => {
            const u = mat.uniforms;
            const k = Math.min(1, dt * 6);
            u.uVel.value = vel;
            u.uHover.value += ((i === hovered ? 1 : 0) - u.uHover.value) * k;
            const dim = i === hovered || i === active ? 0 : 0.85;
            u.uDim.value += (dim - u.uDim.value) * k;
            u.uReveal.value = Math.min(1.1, reveal * 1.1 - Math.abs(i - active) * 0.06);
          });
          renderer.render(scene, camera);
        },
        dispose() {
          canvas.removeEventListener("pointermove", onMove);
          canvas.removeEventListener("pointerleave", onLeave);
          canvas.removeEventListener("click", onClick);
          planes.forEach(({ mat }) => {
            (mat.uniforms.uTex.value as THREE.Texture | null)?.dispose();
            mat.dispose();
          });
          geo.dispose();
        },
      };
    },
    [items],
  );

  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />;
}
