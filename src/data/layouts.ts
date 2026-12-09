/**
 * Indelingen per woningtype, in meters. De gevel (ramen, balkon) ligt boven
 * (y = 0), de toegang (galerij of trapportaal) onder (y = d).
 * Ontwerpregels: slaapkamers bereikbaar via de hal, natte ruimtes naast de
 * hal, woonkamer en slaapkamers aan de gevel, keuken open naar de woonkamer.
 * Dit is een voorstel, geen tekening van de architect.
 */
export type Rect = [x: number, y: number, w: number, h: number];

export type Room = {
  id: string;
  name: string;
  rects: Rect[];
  /** Kleur in het schema, zodat het model de ruimtes kan onderscheiden. */
  color: string;
  colorName: string;
};

export type Layout = {
  w: number;
  d: number;
  rooms: Room[];
  /** Ramen in de gevel (boven) of aan de toegangszijde (onder), in meters vanaf links. */
  windows: { side: "top" | "bottom"; from: number; to: number }[];
  /** Voordeur in de onderwand. */
  entrance: { x: number; len: number };
  balcony: { x: number; w: number; d: number };
  /** Ruimtes met een deur ertussen. */
  doors: [string, string][];
  /** Ruimtes die zonder wand in elkaar overgaan. */
  open: [string, string][];
  /** Inrichting per ruimte, voor in de prompt. */
  notes: Record<string, string>;
};

const C = {
  blue: ["#9ecbff", "light blue"],
  yellow: ["#ffe36e", "yellow"],
  lavender: ["#c9b3ff", "lavender"],
  teal: ["#7fe0cf", "turquoise"],
  green: ["#a8e68f", "bright green"],
  grey: ["#dcdcdc", "light grey"],
  pink: ["#f7b5c8", "pink"],
  orange: ["#ffb870", "orange"],
  beige: ["#e8d3a8", "beige"],
} as const;

const room = (
  id: string,
  name: string,
  rects: Rect[],
  c: keyof typeof C
): Room => ({ id, name, rects, color: C[c][0], colorName: C[c][1] });

const KITCHEN = "straight counter along one wall with sink, hob, oven and fridge";
const BATH = "shower, washbasin, toilet and a washing machine connection";

export const layouts: Record<string, Layout> = {
  "PMC 12": {
    w: 3.6,
    d: 8.4,
    rooms: [
      room("woon", "Woon-/slaapkamer", [[0, 0, 3.6, 4.2]], "blue"),
      room("keuken", "Open keuken", [[0, 4.2, 3.6, 1.5]], "yellow"),
      room("bad", "Badkamer", [[0, 5.7, 2.1, 2.7]], "teal"),
      room("hal", "Hal", [[2.1, 5.7, 1.5, 2.7]], "grey"),
    ],
    windows: [{ side: "top", from: 0.5, to: 3.1 }],
    entrance: { x: 2.85, len: 0.9 },
    balcony: { x: 0.3, w: 3.0, d: 1.2 },
    doors: [["hal", "bad"]],
    open: [["woon", "keuken"], ["hal", "keuken"]],
    notes: {
      woon: "sofa that doubles as bed or a bed alcove, small dining table, TV unit",
      keuken: KITCHEN,
      bad: BATH,
      hal: "meter cupboard and coat hooks",
    },
  },
  "PMC 6": {
    w: 6.1,
    d: 7.5,
    rooms: [
      room("woon", "Woonkamer", [[0, 0, 3.4, 4.2]], "blue"),
      room("slaap", "Slaapkamer", [[3.4, 0, 2.7, 4.2]], "lavender"),
      room("keuken", "Keuken", [[0, 4.2, 2.6, 3.3]], "yellow"),
      room("hal", "Hal", [[2.6, 4.2, 1.8, 3.3]], "grey"),
      room("bad", "Badkamer", [[4.4, 4.2, 1.7, 2.1]], "teal"),
      room("berging", "Berging", [[4.4, 6.3, 1.7, 1.2]], "pink"),
    ],
    windows: [
      { side: "top", from: 0.4, to: 3.0 },
      { side: "top", from: 3.9, to: 5.6 },
    ],
    entrance: { x: 3.5, len: 0.9 },
    balcony: { x: 0, w: 3.4, d: 1.8 },
    doors: [["hal", "slaap"], ["hal", "bad"], ["hal", "berging"]],
    open: [["woon", "keuken"], ["hal", "woon"]],
    notes: {
      woon: "sofa, TV unit, dining table for four",
      slaap: "double bed (1.6 x 2.0 m) and a wardrobe",
      keuken: "L-shaped counter with sink, hob, oven and fridge",
      bad: "shower, washbasin and toilet",
      berging: "washing machine, dryer and shelving",
      hal: "coat hooks",
    },
  },
  "PMC 7": {
    w: 6.8,
    d: 8.4,
    rooms: [
      room("woon", "Woonkamer", [[0, 0, 3.8, 4.2]], "blue"),
      room("slaap1", "Slaapkamer 1", [[3.8, 0, 3.0, 4.2]], "lavender"),
      room("keuken", "Keuken", [[0, 4.2, 3.0, 1.8]], "yellow"),
      room("slaap2", "Slaapkamer 2", [[0, 6.0, 3.0, 2.4]], "orange"),
      room("hal", "Hal", [[3.0, 4.2, 1.8, 4.2]], "grey"),
      room("bad", "Badkamer", [[4.8, 4.2, 2.0, 2.4]], "teal"),
      room("berging", "Berging", [[4.8, 6.6, 2.0, 1.8]], "pink"),
    ],
    windows: [
      { side: "top", from: 0.4, to: 3.4 },
      { side: "top", from: 4.3, to: 6.5 },
      { side: "bottom", from: 0.5, to: 2.5 },
    ],
    entrance: { x: 3.9, len: 0.9 },
    balcony: { x: 0, w: 3.8, d: 1.8 },
    doors: [["hal", "slaap1"], ["hal", "slaap2"], ["hal", "bad"], ["hal", "berging"]],
    open: [["woon", "keuken"], ["hal", "woon"]],
    notes: {
      woon: "sofa, TV unit, dining table for four near the balcony door",
      slaap1: "double bed and a wardrobe",
      slaap2: "single bed or desk and a wardrobe",
      keuken: KITCHEN,
      bad: BATH,
      berging: "washing machine, dryer, shelving and the heating unit",
      hal: "meter cupboard and coat hooks",
    },
  },
  "PMC 14": {
    w: 7.2,
    d: 8.5,
    rooms: [
      room("woon", "Woonkamer", [[0, 0, 4.0, 4.3]], "blue"),
      room("slaap1", "Slaapkamer 1", [[4.0, 0, 3.2, 4.3]], "lavender"),
      room("keuken", "Keuken", [[0, 4.3, 3.2, 2.0]], "yellow"),
      room("slaap2", "Slaapkamer 2", [[0, 6.3, 3.2, 2.2]], "orange"),
      room("hal", "Hal", [[3.2, 4.3, 1.8, 4.2]], "grey"),
      room("bad", "Badkamer", [[5.0, 4.3, 2.2, 2.5]], "teal"),
      room("berging", "Berging", [[5.0, 6.8, 2.2, 1.7]], "pink"),
    ],
    windows: [
      { side: "top", from: 0.4, to: 3.6 },
      { side: "top", from: 4.5, to: 6.8 },
      { side: "bottom", from: 0.5, to: 2.7 },
    ],
    entrance: { x: 4.1, len: 0.9 },
    balcony: { x: 0, w: 4.0, d: 1.8 },
    doors: [["hal", "slaap1"], ["hal", "slaap2"], ["hal", "bad"], ["hal", "berging"]],
    open: [["woon", "keuken"], ["hal", "woon"]],
    notes: {
      woon: "sofa, TV unit, dining table for four near the balcony door",
      slaap1: "double bed and a wardrobe",
      slaap2: "single bed or desk and a wardrobe",
      keuken: KITCHEN,
      bad: BATH,
      berging: "washing machine, dryer, shelving and the heating unit",
      hal: "meter cupboard and coat hooks",
    },
  },
  "PMC 8": {
    w: 9.6,
    d: 7.9,
    rooms: [
      room("slaap1", "Slaapkamer 1", [[0, 0, 3.0, 4.2]], "lavender"),
      room("woon", "Woonkamer met open keuken", [[3.0, 0, 4.6, 4.2]], "blue"),
      room("slaap2", "Slaapkamer 2", [[7.6, 0, 2.0, 4.2]], "orange"),
      room("slaap3", "Slaapkamer 3", [[0, 4.2, 2.0, 3.7]], "beige"),
      room("hal", "Hal", [[2.0, 4.2, 2.2, 3.7], [4.2, 4.2, 5.4, 1.0]], "grey"),
      room("bad", "Badkamer", [[4.2, 5.2, 2.4, 2.7]], "teal"),
      room("toilet", "Toilet", [[6.6, 5.2, 1.5, 2.7]], "green"),
      room("berging", "Berging", [[8.1, 5.2, 1.5, 2.7]], "pink"),
    ],
    windows: [
      { side: "top", from: 0.4, to: 2.6 },
      { side: "top", from: 3.4, to: 7.2 },
      { side: "top", from: 7.9, to: 9.3 },
      { side: "bottom", from: 0.4, to: 1.6 },
    ],
    entrance: { x: 3.1, len: 0.9 },
    balcony: { x: 3.0, w: 4.6, d: 1.8 },
    doors: [
      ["hal", "slaap1"], ["hal", "slaap2"], ["hal", "slaap3"],
      ["hal", "bad"], ["hal", "toilet"], ["hal", "berging"],
    ],
    open: [["hal", "woon"]],
    notes: {
      slaap1: "double bed and a wardrobe",
      woon: "kitchen island or counter along the back, dining table for six, sofa and TV unit, balcony door",
      slaap2: "single or double bed and a wardrobe",
      slaap3: "single bed and a desk",
      bad: "bathtub, walk-in shower, double washbasin and a washing machine",
      toilet: "toilet and a small hand basin",
      berging: "shelving, dryer and the heating unit",
      hal: "meter cupboard and coat hooks",
    },
  },
};

export const roomArea = (r: Room) => r.rects.reduce((s, [, , w, h]) => s + w * h, 0);
