import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import cestShot from "../../assets/cest dashboard web.png";
import devLadderShot from "../../assets/DevLadder.png";
import triregShot from "../../assets/trireg for web.png";

/**
 * Hero "workspace": a laptop, a tablet and a floating browser window showing real
 * projects. They drift with the mouse and fly out as you scroll past the hero.
 */

type Item = {
  obj: THREE.Object3D;
  base: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
  phase: number;
  exit: THREE.Vector3;
};

/** Crop a texture like CSS `object-fit: cover`, anchored to the top. */
function coverTexture(tex: THREE.Texture, planeAspect: number) {
  const img = tex.image as { width: number; height: number } | undefined;
  if (!img?.width) return;
  const imgAspect = img.width / img.height;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  if (imgAspect > planeAspect) {
    tex.repeat.set(planeAspect / imgAspect, 1);
    tex.offset.set((1 - tex.repeat.x) / 2, 0);
  } else {
    tex.repeat.set(1, imgAspect / planeAspect);
    tex.offset.set(0, 1 - tex.repeat.y);
  }
  tex.needsUpdate = true;
}

export function createDevices(renderer: THREE.WebGLRenderer) {
  const root = new THREE.Group();
  const loader = new THREE.TextureLoader();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  const screenMaterial = (url: string, aspect: number) => {
    const mat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    loader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      coverTexture(tex, aspect);
      mat.map = track(tex);
      mat.needsUpdate = true;
    });
    return mat;
  };

  const shell = track(new THREE.MeshStandardMaterial({ color: 0xe6ebe8, metalness: 0.35, roughness: 0.32 }));
  const bezel = track(new THREE.MeshStandardMaterial({ color: 0x0f1512, metalness: 0.2, roughness: 0.5 }));
  const keys = track(new THREE.MeshStandardMaterial({ color: 0xc9d1cc, metalness: 0.2, roughness: 0.7 }));

  /* ---------- laptop ---------- */
  const laptop = new THREE.Group();
  const base = new THREE.Mesh(track(new RoundedBoxGeometry(3, 0.09, 2, 4, 0.04)), shell);
  laptop.add(base);
  const deck = new THREE.Mesh(track(new THREE.PlaneGeometry(2.6, 1.05)), keys);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, 0.047, -0.28);
  laptop.add(deck);
  const pad = new THREE.Mesh(track(new THREE.PlaneGeometry(0.95, 0.55)), keys);
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.047, 0.58);
  laptop.add(pad);
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.045, -0.98);
  hinge.rotation.x = -0.32;
  const lid = new THREE.Mesh(track(new RoundedBoxGeometry(3, 1.95, 0.06, 4, 0.04)), bezel);
  lid.position.y = 0.975;
  hinge.add(lid);
  const laptopScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(2.82, 1.77)), screenMaterial(triregShot, 2.82 / 1.77));
  laptopScreen.position.set(0, 0.985, 0.032);
  hinge.add(laptopScreen);
  laptop.add(hinge);

  /* ---------- tablet ---------- */
  const tablet = new THREE.Group();
  tablet.add(new THREE.Mesh(track(new RoundedBoxGeometry(2.4, 1.5, 0.07, 4, 0.09)), bezel));
  const tabletScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(2.26, 1.36)), screenMaterial(cestShot, 2.26 / 1.36));
  tabletScreen.position.z = 0.037;
  tablet.add(tabletScreen);

  /* ---------- floating browser window ---------- */
  const panel = new THREE.Group();
  const frame = new THREE.Mesh(
    track(new RoundedBoxGeometry(2.1, 1.32, 0.03, 4, 0.06)),
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })),
  );
  panel.add(frame);
  const bar = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.0, 0.12)),
    track(new THREE.MeshBasicMaterial({ color: 0xf1f5f2 })),
  );
  bar.position.set(0, 0.57, 0.017);
  panel.add(bar);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    const dot = new THREE.Mesh(track(new THREE.CircleGeometry(0.025, 16)), track(new THREE.MeshBasicMaterial({ color: c })));
    dot.position.set(-0.92 + i * 0.075, 0.57, 0.018);
    panel.add(dot);
  });
  const panelScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(2.0, 1.08)), screenMaterial(devLadderShot, 2 / 1.08));
  panelScreen.position.set(0, -0.06, 0.017);
  panel.add(panelScreen);

  const items: Item[] = [
    {
      obj: laptop,
      base: new THREE.Vector3(1.75, -0.85, 0.4),
      rot: new THREE.Euler(0.42, -0.58, 0.04),
      scale: 0.42,
      phase: 0,
      exit: new THREE.Vector3(-0.6, 2.6, 1.6),
    },
    {
      obj: tablet,
      base: new THREE.Vector3(2.75, 0.62, -0.9),
      rot: new THREE.Euler(0.12, -0.42, 0.07),
      scale: 0.46,
      phase: 1.7,
      exit: new THREE.Vector3(1.2, 3.4, 0.8),
    },
    {
      obj: panel,
      base: new THREE.Vector3(1.05, 1.2, -1.4),
      rot: new THREE.Euler(0.05, -0.18, -0.06),
      scale: 0.6,
      phase: 3.1,
      exit: new THREE.Vector3(-1.4, 3.8, 0.4),
    },
  ];
  items.forEach((it) => root.add(it.obj));

  const lights = [new THREE.HemisphereLight(0xffffff, 0xcfe8d6, 1.6), new THREE.DirectionalLight(0xffffff, 1.4)];
  lights[1].position.set(3, 5, 6);
  lights.forEach((l) => root.add(l));

  const ease = (t: number) => 1 - Math.pow(1 - t, 3);

  return {
    root,
    /**
     * @param time    seconds since start
     * @param intro   0→1 entrance progress
     * @param exit    0 = hero in view, 1 = scrolled one screen past it
     * @param xScale  horizontal squeeze for narrow viewports
     */
    update(time: number, intro: number, exit: number, mouseX: number, mouseY: number, xScale: number) {
      const show = exit < 1.35;
      root.visible = show;
      if (!show) return;
      const e = ease(Math.min(1, intro));
      const x = Math.min(1, Math.max(0, exit));
      const xe = x * x;
      items.forEach((it, i) => {
        const float = Math.sin(time * 0.9 + it.phase) * 0.07;
        const delay = Math.max(0, Math.min(1, e * 1.3 - i * 0.15));
        it.obj.position.set(
          it.base.x * xScale + it.exit.x * xe,
          it.base.y + float - (1 - delay) * 2.2 + it.exit.y * xe,
          it.base.z + it.exit.z * xe,
        );
        it.obj.rotation.set(
          it.rot.x + mouseY * 0.12 + xe * 0.9 + (1 - delay) * 0.6,
          it.rot.y + mouseX * 0.22 - xe * 0.5,
          it.rot.z + Math.sin(time * 0.6 + it.phase) * 0.02,
        );
        it.obj.scale.setScalar(it.scale * (0.6 + 0.4 * delay) * (1 - xe * 0.25));
      });
      // lid opens during the intro
      hinge.rotation.x = -0.32 + (1 - e) * 1.85;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
