/**
 * Uitsneden (3:2) van public/forma/referentie/vogelvlucht.png (1856x960).
 * Smaller dan 900 pixels niet: dan wordt het beeld onscherp.
 * x en y zijn het middelpunt, w de breedte in pixels.
 */
export const AREAS = {
  wijkgebouw: { x: 920, y: 435, w: 900 },
  hof: { x: 840, y: 525, w: 900 },
  pluktuin: { x: 645, y: 480, w: 900 },
  schuur: { x: 735, y: 590, w: 900 },
  blokWest: { x: 470, y: 530, w: 900 },
  blokZuid: { x: 830, y: 660, w: 900 },
  blokOost: { x: 1130, y: 630, w: 900 },
  blokNoord: { x: 680, y: 380, w: 900 },
  rand: { x: 1200, y: 660, w: 900 },
  ensemble: { x: 790, y: 540, w: 1200 },
} as const;

export type AreaId = keyof typeof AREAS;
