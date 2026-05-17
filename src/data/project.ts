export type FormaView = {
  id: string;
  label: string;
  caption: string;
  src: string;
  kind: "map" | "plan" | "massing" | "render" | "diagram";
};

export const project = {
  developer: "Blauwhoed",
  name: "Buiten Gewoon Wijk",
  tagline: "Wonen tussen weide en wijk",
  location: "ASR Dutch Farmland — H673",
  area_m2: 26880,
  apartments: 102,
  source: "Autodesk Forma",
  programme: [
    { code: "PMC 12", size: 30, units: 10 },
    { code: "PMC 6", size: 46, units: 20 },
    { code: "PMC 7", size: 57, units: 24 },
    { code: "PMC 14", size: 61, units: 32 },
    { code: "PMC 8", size: 76, units: 16 },
  ],
};

export const views: FormaView[] = [
  {
    id: "locatie",
    label: "Locatie",
    caption: "Eigendomskaart — Lage Bremweg",
    src: "/forma/01-locatie.png",
    kind: "map",
  },
  {
    id: "ligging",
    label: "Ligging",
    caption: "Ligging in landschap",
    src: "/forma/02-ligging.png",
    kind: "map",
  },
  {
    id: "context",
    label: "Stedelijke context",
    caption: "Relatie met bestaande wijk",
    src: "/forma/06-context.png",
    kind: "map",
  },
  {
    id: "invulling",
    label: "Mogelijke invulling",
    caption: "Eerste stedenbouwkundige schets",
    src: "/forma/04-invulling.png",
    kind: "plan",
  },
  {
    id: "spuitzones",
    label: "Spuitzones 50m",
    caption: "Aandachtszones agrarisch gebied",
    src: "/forma/05-spuitzones.png",
    kind: "plan",
  },
  {
    id: "functies",
    label: "Functies",
    caption: "Centraal parkeren, pluktuin, WIJK gebouw",
    src: "/forma/07-functies.png",
    kind: "massing",
  },
  {
    id: "woningtypes",
    label: "Woningtypes",
    caption: "Programma — 102 appartementen",
    src: "/forma/11-woningtypes.png",
    kind: "massing",
  },
  {
    id: "alzijdig",
    label: "Alzijdige blokken",
    caption: "Geen achterkanten — uitzicht in alle richtingen",
    src: "/forma/10-alzijdig.png",
    kind: "diagram",
  },
  {
    id: "natuur",
    label: "Wonen met de natuur",
    caption: "Groene loper tussen de blokken",
    src: "/forma/09-natuur.png",
    kind: "diagram",
  },
  {
    id: "sfeerbeeld",
    label: "Sfeerbeeld",
    caption: "Vogelvlucht impressie",
    src: "/forma/08-sfeerbeeld.png",
    kind: "render",
  },
];

export const heroView = views.find((v) => v.id === "sfeerbeeld")!;
