import type { AreaId } from "./areas";

/**
 * Camerastandpunten op de grond. De tekeningen zijn bovenaanzichten, dus het
 * model leidt deze blikrichtingen zelf af: de geometrie is een benadering.
 * `area` is de uitsnede van de vogelvlucht rond het standpunt.
 */
export const VIEWPOINTS = {
  wijkplein: {
    area: "wijkgebouw",
    text: "Eye level (1.6 m), standing on the open lawn in the central courtyard, looking toward the WIJK building: a long low timber building with a flat roof and a glazed middle section. Three-storey timber blocks stand further back among trees.",
  },
  wijkterras: {
    area: "wijkgebouw",
    text: "Eye level (1.6 m), at the side of the WIJK building (long low timber building, flat roof, large glazed middle section), looking along its facade with a terrace in front and a three-storey residential block in the background.",
  },
  ringpad: {
    area: "hof",
    text: "Eye level (1.5 m) on the curving gravel path that circles the courtyard lawns, looking along the path. Flat-roofed timber blocks and small timber sheds appear between wild planting and trees.",
  },
  pluktuin: {
    area: "pluktuin",
    text: "Eye level (1.4 m) inside the smaller left garden oval of the courtyard (the community vegetable garden), with plant beds in the foreground and a three-storey timber residential block with balconies rising behind the trees.",
  },
  gevelwest: {
    area: "blokWest",
    text: "Eye level (1.6 m) on the grass in front of the west residential block, looking at its facade: three storeys, vertical timber cladding, regular windows, balconies, flat roof with a stepped, slightly lower wing.",
  },
  gevelzuid: {
    area: "blokZuid",
    text: "Eye level (1.6 m) on the path beside the southern residential block, looking at its long timber facade with balconies; the open gallery gap between its two wings is visible. Flat roofs, three storeys.",
  },
  gevelnoord: {
    area: "blokNoord",
    text: "Eye level (1.6 m) near the northern residential block, looking at its facade of vertical timber cladding with balconies, three storeys, flat roof; beyond it the garden plots and a row of trees.",
  },
  polderrand: {
    area: "rand",
    text: "Eye level (1.5 m) from the open polder grassland on the edge of the site, looking in toward the development: flowery meadow in the foreground, a belt of trees, and a three-storey flat-roofed timber block behind them.",
  },
  schuurhoek: {
    area: "schuur",
    text: "Eye level (1.5 m) next to a small timber shed with a flat roof and vertical cladding, on the path between lawns, with a three-storey timber block in the background.",
  },
  laag: {
    area: "hof",
    text: "Low drone position at 12 m height above the courtyard, looking horizontally slightly downward across the lawns and gravel path toward the WIJK building and the flat-roofed timber blocks around it.",
  },
} as const satisfies Record<string, { area: AreaId; text: string }>;

export type ViewpointId = keyof typeof VIEWPOINTS;
