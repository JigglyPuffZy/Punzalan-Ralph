import type { MotionValue } from "framer-motion";
import { useRef } from "react";
import * as THREE from "three";
import { useWebGL } from "./useWebGL";

const vertex = /* glsl */ `
uniform float uTime;
uniform float uAssemble;
uniform float uPixelRatio;
uniform float uSize;
uniform float uWave;
uniform float uDuo;
uniform vec2 uMouse;
uniform vec3 uDark;
uniform vec3 uLight;
attribute vec3 aTarget;
attribute vec3 aScatter;
attribute vec3 aColor;
attribute float aRand;
varying vec3 vColor;
varying float vAlpha;
void main(){
  float a = smoothstep(aRand * 0.35, aRand * 0.35 + 0.65, uAssemble);
  vec3 p = mix(aScatter, aTarget, a);
  p.z += sin(uTime * 1.3 + aTarget.x * 2.2 + aTarget.y * 1.7) * 0.035;
  float d = length(aTarget.xy);
  p.z += sin(d * 7.0 - uTime * 7.0) * uWave * 0.18;
  vec2 diff = p.xy - uMouse;
  float dist = length(diff);
  float force = smoothstep(0.85, 0.0, dist) * a;
  p.xy += normalize(diff + 1e-4) * force * 0.32;
  p.z += force * 0.7;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float lum = dot(aColor, vec3(0.299, 0.587, 0.114));
  gl_PointSize = uSize * (0.55 + lum * 0.9) * uPixelRatio * (1.0 / -mv.z);
  vColor = mix(aColor, mix(uDark, uLight, lum), uDuo);
  vAlpha = 0.2 + a * 0.8;
}
`;

const fragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor, vAlpha * smoothstep(0.5, 0.38, d));
}
`;

/**
 * Ralph's photo rebuilt from thousands of particles.
 * `assemble` (0→1) pulls them from a scattered cloud into the portrait;
 * `step` changes the colour treatment and sends a ripple through it.
 */
export default function PortraitParticles({
  src,
  assemble,
  step,
}: {
  src: string;
  assemble: MotionValue<number>;
  step: MotionValue<number>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useWebGL(
    canvasRef,
    (renderer, w, h) => {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 50);
      camera.position.set(0, 0, 7);
      const group = new THREE.Group();
      scene.add(group);

      const mobile = window.innerWidth < 768;
      const material = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uAssemble: { value: 0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uSize: { value: mobile ? 44 : 40 },
          uWave: { value: 0 },
          uDuo: { value: 0 },
          uMouse: { value: new THREE.Vector2(99, 99) },
          uDark: { value: new THREE.Color("#052e16") },
          uLight: { value: new THREE.Color("#bbf7d0") },
        },
      });
      let points: THREE.Points | null = null;
      let planeH = 3.4;

      // sample the photo into particles
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const sw = mobile ? 110 : 165;
        const sh = Math.round(sw * (img.height / img.width));
        const c = document.createElement("canvas");
        c.width = sw;
        c.height = sh;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, sw, sh);
        const data = ctx.getImageData(0, 0, sw, sh).data;
        const planeW = planeH * (sw / sh);
        const count = sw * sh;
        const target = new Float32Array(count * 3);
        const scatter = new Float32Array(count * 3);
        const color = new Float32Array(count * 3);
        const rand = new Float32Array(count);
        for (let y = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++) {
            const i = y * sw + x;
            const r = data[i * 4] / 255;
            const g = data[i * 4 + 1] / 255;
            const b = data[i * 4 + 2] / 255;
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            target[i * 3] = (x / sw - 0.5) * planeW;
            target[i * 3 + 1] = -(y / sh - 0.5) * planeH;
            target[i * 3 + 2] = (lum - 0.5) * 0.5;
            const radius = 3 + Math.random() * 5;
            const th = Math.random() * Math.PI * 2;
            const ph = Math.acos(2 * Math.random() - 1);
            scatter[i * 3] = radius * Math.sin(ph) * Math.cos(th);
            scatter[i * 3 + 1] = radius * Math.sin(ph) * Math.sin(th);
            scatter[i * 3 + 2] = radius * Math.cos(ph) - 2;
            color[i * 3] = r;
            color[i * 3 + 1] = g;
            color[i * 3 + 2] = b;
            rand[i] = Math.random();
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(target, 3));
        geo.setAttribute("aTarget", new THREE.BufferAttribute(target, 3));
        geo.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
        geo.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
        geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
        points = new THREE.Points(geo, material);
        group.add(points);
      };
      img.src = src;

      // cursor in world space (z = 0 plane)
      const mouse = new THREE.Vector2(99, 99);
      const smoothMouse = new THREE.Vector2(99, 99);
      const onMove = (e: PointerEvent) => {
        const rect = canvasRef.current!.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        mouse.set(nx * halfH * camera.aspect, ny * halfH);
      };
      const onLeave = () => mouse.set(99, 99);
      window.addEventListener("pointermove", onMove, { passive: true });
      canvasRef.current?.addEventListener("pointerleave", onLeave);

      const DUO = [0, 0.9, 0.55, 1, 0.2];
      let lastStep = -1;
      return {
        resize(width, height) {
          camera.aspect = width / height;
          // keep the portrait fully in frame on tall/narrow canvases
          camera.position.z = camera.aspect < 0.9 ? 7 / Math.max(camera.aspect, 0.55) * 0.9 : 7;
          camera.updateProjectionMatrix();
        },
        update(dt, time) {
          const u = material.uniforms;
          const s = Math.round(step.get());
          if (s !== lastStep) {
            if (lastStep !== -1) u.uWave.value = 1;
            lastStep = s;
          }
          u.uWave.value *= Math.pow(0.18, dt);
          u.uTime.value = time;
          u.uAssemble.value += (assemble.get() - u.uAssemble.value) * Math.min(1, dt * 4);
          u.uDuo.value += ((DUO[s] ?? 0) - u.uDuo.value) * Math.min(1, dt * 3);
          if (mouse.x > 50) smoothMouse.set(99, 99);
          else smoothMouse.lerp(mouse, Math.min(1, dt * 8));
          (u.uMouse.value as THREE.Vector2).copy(smoothMouse);
          const a = u.uAssemble.value as number;
          group.rotation.y = (1 - a) * 0.9 + (mouse.x < 50 ? mouse.x * 0.04 : 0);
          group.rotation.x = (mouse.y < 50 ? -mouse.y * 0.04 : 0);
          renderer.render(scene, camera);
        },
        dispose() {
          window.removeEventListener("pointermove", onMove);
          points?.geometry.dispose();
          material.dispose();
        },
      };
    },
    [src],
  );

  return <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />;
}
