/**
 * Uitsneden (3:2) van public/forma/referentie/vogelvlucht.png (1856x960).
 * x en y zijn het middelpunt, w de breedte in pixels.
 */
export const AREAS = {
  wijkgebouw: { x: 920, y: 435, w: 480 },
  hof: { x: 840, y: 525, w: 540 },
  pluktuin: { x: 645, y: 480, w: 480 },
  schuur: { x: 735, y: 590, w: 480 },
  blokWest: { x: 450, y: 530, w: 600 },
  blokZuid: { x: 830, y: 690, w: 600 },
  blokOost: { x: 1140, y: 630, w: 600 },
  blokNoord: { x: 680, y: 380, w: 540 },
  rand: { x: 1180, y: 700, w: 720 },
  ensemble: { x: 790, y: 540, w: 1200 },
} as const;

export type AreaId = keyof typeof AREAS;
