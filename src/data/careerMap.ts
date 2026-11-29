import arcImage from "../assets/ARC.png";
import briorayImage from "../assets/Brioray for figma.png";
import cestImage from "../assets/cest dashboard web.png";
import evalImage from "../assets/Eval.png";
import osgImage from "../assets/OSG DOST.png";
import triregImage from "../assets/trireg for web.png";
import uledImage from "../assets/ultimate led course web.png";
import vtrackImage from "../assets/vtrack web dashboard.png";

/**
 * Where each role happened, for the Career map.
 * Coordinates come from each organisation's published address (see `source`);
 * remote roles are pinned to the client's country/city.
 * Place photos are from Wikimedia Commons and must keep their credit line.
 */

export type LngLat = [number, number];

export interface CareerPhoto {
  src: string;
  alt: string;
  /** shown under the photo; required for Wikimedia images */
  credit?: { author: string; license: string; href: string };
  /** screenshots of the work (shown whole, not cropped) */
  kind: "place" | "work";
}

export interface CareerPlace {
  coords: LngLat;
  place: string;
  remote?: boolean;
  /** zoom level to fly to (country-level for remote clients) */
  zoom: number;
  photos: CareerPhoto[];
  source?: string;
}

/** Ralph's home base — every route starts here. Centro, Santo Tomas (PhilAtlas). */
export const HOME: { coords: LngLat; label: string } = {
  coords: [121.7657, 17.4],
  label: "Home base · Centro, Santo Tomas, Isabela",
};

const wiki = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const careerPlaces: Record<string, CareerPlace> = {
  dost: {
    coords: [121.752911, 17.652181],
    place: "DOST Region II, #2 Dalan na Paccurofon corner Matunung St., Carig Sur, Tuguegarao City",
    zoom: 13.2,
    source: "region2.dost.gov.ph/contact-us",
    photos: [
      {
        kind: "place",
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Tuguegarao_Carig%2C_Enrile_Avenue_city_hall_area_%28Tuguegarao%2C_Cagayan%3B_11-18-2022%29.jpg/1280px-Tuguegarao_Carig%2C_Enrile_Avenue_city_hall_area_%28Tuguegarao%2C_Cagayan%3B_11-18-2022%29.jpg",
        alt: "Enrile Avenue in Carig, Tuguegarao City",
        credit: {
          author: "Patrickroque01",
          license: "CC BY-SA 4.0",
          href: wiki("Tuguegarao_Carig,_Enrile_Avenue_city_hall_area_(Tuguegarao,_Cagayan;_11-18-2022).jpg"),
        },
      },
      { kind: "work", src: cestImage, alt: "CEST 2.0 dashboard" },
      { kind: "work", src: evalImage, alt: "Training evaluation analytics dashboard" },
      { kind: "work", src: osgImage, alt: "OSG DOST case management dashboard" },
    ],
  },
  "one-over-zero": {
    coords: [121.015524, 14.557554],
    place: "4th Floor, PhilCox Building, 172 Salcedo St., Legazpi Village, Makati City",
    zoom: 14,
    source: "oneoverzero.com.ph",
    photos: [
      {
        kind: "place",
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/Makati_Skyline_from_Skyway.jpg/1280px-Makati_Skyline_from_Skyway.jpg",
        alt: "Makati skyline seen from the Skyway",
        credit: { author: "Lawrence Ruiz", license: "CC BY-SA 4.0", href: wiki("Makati_Skyline_from_Skyway.jpg") },
      },
    ],
  },
  va4u: {
    coords: [144.9631, -37.8136],
    place: "Melbourne, Victoria, Australia (Australian Rewards Club)",
    remote: true,
    zoom: 4,
    source: "australianrewardsclub.com.au/contact",
    photos: [{ kind: "work", src: arcImage, alt: "Australian Rewards Club landing page" }],
  },
  "caribbean-led": {
    coords: [-61.40718, 10.640398],
    place: "21 Lyndon Street, Curepe, Trinidad and Tobago",
    remote: true,
    zoom: 11,
    source: "caribbeanledsolutions.com/contact-us",
    photos: [
      { kind: "work", src: uledImage, alt: "Ultimate LED course website" },
      { kind: "work", src: briorayImage, alt: "Brioray platform design" },
    ],
  },
  dilg: {
    coords: [121.766522, 17.39931],
    place: "DILG Santo Tomas Field Office, Municipal Hall, Centro, Santo Tomas, Isabela",
    zoom: 14,
    source: "region2.dilg.gov.ph (MLGOO, DILG Sto. Tomas)",
    photos: [],
  },
  "lgu-sto-tomas": {
    coords: [121.766522, 17.39931],
    place: "Municipal Hall, Centro, Santo Tomas, Isabela",
    zoom: 14,
    source: "lgustotomas.com/contact",
    photos: [
      {
        kind: "place",
        src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Calinaoan_centro_ricefields.jpg/1280px-Calinaoan_centro_ricefields.jpg",
        alt: "Rice fields in Calinaoan Centro, Santo Tomas, Isabela",
        credit: { author: "Louiejrsalvador", license: "CC BY-SA 3.0", href: wiki("Calinaoan_centro_ricefields.jpg") },
      },
    ],
  },
  freelance: {
    coords: [121.7657, 17.4],
    place: "Santo Tomas, Isabela (remote, client teams)",
    zoom: 9,
    photos: [
      { kind: "work", src: triregImage, alt: "TriReg tricycle permit registration dashboard" },
      { kind: "work", src: vtrackImage, alt: "VTrack violator tracking dashboard" },
    ],
  },
};
