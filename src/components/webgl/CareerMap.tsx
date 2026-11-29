import { Map as MapLibre, Marker, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import type { LngLat } from "../../data/careerMap";

export interface MapStop {
  id: string;
  coords: LngLat;
  zoom: number;
  remote?: boolean;
  logo?: string;
  initials: string;
  label: string;
}

// MapLibre's worker imports a sibling "shared" file, so it must be served next to it:
// in dev straight from node_modules, in production from /vendor (copied by scripts/copy-maplibre.mjs).
setWorkerUrl(
  import.meta.env.DEV
    ? "/node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs"
    : "/vendor/maplibre/maplibre-gl-worker.mjs",
);

const STYLE = "https://tiles.openfreemap.org/styles/positron";
const GREEN = "#22c55e";
const GREEN_DARK = "#15803d";

/** Great-circle arc between two points, with longitudes unwrapped so it never jumps across the map. */
function arc(from: LngLat, to: LngLat, steps = 96): LngLat[] {
  const rad = Math.PI / 180;
  const [l1, p1] = [from[0] * rad, from[1] * rad];
  const [l2, p2] = [to[0] * rad, to[1] * rad];
  const d = 2 * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2));
  if (d < 1e-6) return [from, to];
  const out: LngLat[] = [];
  let prev = from[0];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const a = Math.sin((1 - f) * d) / Math.sin(d);
    const b = Math.sin(f * d) / Math.sin(d);
    const x = a * Math.cos(p1) * Math.cos(l1) + b * Math.cos(p2) * Math.cos(l2);
    const y = a * Math.cos(p1) * Math.sin(l1) + b * Math.cos(p2) * Math.sin(l2);
    const z = a * Math.sin(p1) + b * Math.sin(p2);
    let lng = Math.atan2(y, x) / rad;
    const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) / rad;
    while (lng - prev > 180) lng -= 360;
    while (lng - prev < -180) lng += 360;
    prev = lng;
    out.push([lng, lat]);
  }
  return out;
}

function pinElement(stop: MapStop, onClick: () => void) {
  const el = document.createElement("button");
  el.type = "button";
  el.setAttribute("aria-label", stop.label);
  el.className = "career-pin";
  el.innerHTML = `
    <span class="career-pin__pulse"></span>
    <span class="career-pin__badge">${
      stop.logo ? `<img src="${stop.logo}" alt="" />` : `<span class="career-pin__initials">${stop.initials}</span>`
    }</span>
    <span class="career-pin__label">${stop.label}</span>`;
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });
  return el;
}

/**
 * WebGL map (MapLibre on OpenStreetMap data) that flies from stop to stop.
 * Starts as a globe; routes arc out from Ralph's home base to every workplace.
 */
export default function CareerMap({
  stops,
  home,
  active,
  onSelect,
  padding,
}: {
  stops: MapStop[];
  home: { coords: LngLat; label: string };
  active: number;
  onSelect: (index: number) => void;
  /** keeps the focused pin clear of overlaid UI (px) */
  padding: { top: number; right: number; bottom: number; left: number };
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibre | null>(null);
  const markersRef = useRef<HTMLElement[]>([]);
  const readyRef = useRef(false);
  const homeRef = useRef<HTMLElement | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const paddingRef = useRef(padding);
  paddingRef.current = padding;
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const map = new MapLibre({
      container,
      style: STYLE,
      center: home.coords,
      zoom: 1.4,
      pitch: 0,
      interactive: false,
      attributionControl: { compact: true },
      fadeDuration: 150,
    });
    mapRef.current = map;

    const routes = {
      type: "FeatureCollection" as const,
      features: stops.map((s, i) => ({
        type: "Feature" as const,
        properties: { index: i, remote: !!s.remote },
        geometry: { type: "LineString" as const, coordinates: arc(home.coords, s.coords) },
      })),
    };

    map.on("style.load", () => {
      try {
        map.setProjection({ type: "globe" });
      } catch {
        /* older GPUs: flat map is fine */
      }
      // soften the basemap toward the site palette
      for (const [layer, prop, value] of [
        ["water", "fill-color", "#d6ece0"],
        ["background", "background-color", "#f6f8f5"],
      ] as const) {
        if (map.getLayer(layer)) map.setPaintProperty(layer, prop, value);
      }
      map.addSource("routes", { type: "geojson", data: routes });
      map.addLayer({
        id: "routes-all",
        type: "line",
        source: "routes",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": GREEN, "line-width": 1.6, "line-opacity": 0.45, "line-dasharray": [2, 2] },
      });
      map.addLayer({
        id: "routes-active",
        type: "line",
        source: "routes",
        filter: ["==", ["get", "index"], activeRef.current],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": GREEN_DARK, "line-width": 3.5, "line-opacity": 0.95 },
      });
      readyRef.current = true;
      focus(activeRef.current, true);
    });

    // home marker
    const homeEl = document.createElement("div");
    homeEl.className = "career-home";
    homeEl.innerHTML = `<span class="career-home__dot"></span><span class="career-pin__label">${home.label}</span>`;
    new Marker({ element: homeEl, anchor: "center" }).setLngLat(home.coords).addTo(map);
    homeRef.current = homeEl;

    // workplace markers
    markersRef.current = stops.map((s, i) => {
      const el = pinElement(s, () => onSelectRef.current(i));
      new Marker({ element: el, anchor: "bottom" }).setLngLat(s.coords).addTo(map);
      return el;
    });

    return () => {
      readyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function focus(i: number, instant = false) {
    const map = mapRef.current;
    const stop = stops[i];
    if (!map || !stop) return;
    markersRef.current.forEach((el, k) => el.classList.toggle("is-active", k === i));
    // hide the home label when the focused workplace is right next to it, so labels never collide
    const near = Math.hypot(stop.coords[0] - home.coords[0], stop.coords[1] - home.coords[1]) < 0.08;
    homeRef.current?.classList.toggle("is-quiet", near);
    if (readyRef.current && map.getLayer("routes-active")) map.setFilter("routes-active", ["==", ["get", "index"], i]);
    const options = {
      center: stop.coords,
      zoom: stop.zoom,
      pitch: stop.remote ? 0 : 52,
      bearing: stop.remote ? 0 : -18 + i * 6,
      padding: paddingRef.current,
    };
    if (instant) map.jumpTo(options);
    else map.flyTo({ ...options, duration: 2600, curve: 1.5, essential: true });
  }

  useEffect(() => {
    if (readyRef.current) focus(active);
    else markersRef.current.forEach((el, k) => el.classList.toggle("is-active", k === active));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    map.easeTo({ padding, duration: 400 });
  }, [padding]);

  return <div ref={containerRef} className="absolute inset-0 h-full w-full" />;
}
