export type PhaseId = "concept" | "vo" | "do";

export const PHASES: {
  id: PhaseId;
  label: string;
  short: string;
  description: string;
  quality: "high" | "xhigh";
}[] = [
  {
    id: "concept",
    label: "Conceptontwerp",
    short: "Concept",
    description:
      "Grove schets als richting. Het model krijgt vrijheid in massa, gevel en sfeer; bedoeld om varianten te vergelijken.",
    quality: "high",
  },
  {
    id: "vo",
    label: "Voorlopig ontwerp",
    short: "VO",
    description:
      "Het gekozen concept uitgewerkt binnen de contouren van de tekening: gevelopbouw, materialen en buitenruimte.",
    quality: "xhigh",
  },
  {
    id: "do",
    label: "Definitief ontwerp",
    short: "DO",
    description:
      "De tekening is leidend. Het model voegt alleen materiaal, licht en aankleding toe en verandert geen lijnen.",
    quality: "xhigh",
  },
];

export const phaseById = Object.fromEntries(PHASES.map((p) => [p.id, p])) as Record<
  PhaseId,
  (typeof PHASES)[number]
>;

export type ViewId =
  | "situatie"
  | "vogelvlucht"
  | "straatbeeld"
  | "gevel"
  | "plattegrond"
  | "interieur";

export const VIEWS: {
  id: ViewId;
  label: string;
  size: "2304x1536" | "1920x1920";
  prompt: string;
}[] = [
  {
    id: "vogelvlucht",
    label: "Vogelvlucht",
    size: "2304x1536",
    prompt:
      "Aerial drone photograph at about 45 degrees showing the whole plan with its surroundings.",
  },
  {
    id: "straatbeeld",
    label: "Straatbeeld",
    size: "2304x1536",
    prompt:
      "Eye-level photograph from the public space, camera at 1.6 m, 28 mm lens, with a few residents in the foreground.",
  },
  {
    id: "gevel",
    label: "Gevelbeeld",
    size: "2304x1536",
    prompt:
      "Frontal eye-level photograph of the main facade, vertical lines straight, showing cladding, window frames and entrance in detail.",
  },
  {
    id: "situatie",
    label: "Situatie (bovenaanzicht)",
    size: "1920x1920",
    prompt:
      "Top-down coloured site plan, orthographic, with roofs, paving, planting and water rendered in soft realistic colours.",
  },
  {
    id: "plattegrond",
    label: "Plattegrond",
    size: "1920x1920",
    prompt:
      "Top-down furnished floor plan, orthographic, clean architectural presentation style with Dutch room labels.",
  },
  {
    id: "interieur",
    label: "Interieur",
    size: "2304x1536",
    prompt:
      "Interior photograph of the living area at eye level, 24 mm lens, daylight through the windows.",
  },
];

export const viewById = Object.fromEntries(VIEWS.map((v) => [v.id, v])) as Record<
  ViewId,
  (typeof VIEWS)[number]
>;

export const LIBRARY_KINDS = [
  { id: "concept", label: "Concepten", single: "Concept" },
  { id: "architectuur", label: "Architectuur", single: "Architectuurstijl" },
  { id: "materiaal", label: "Materialen", single: "Materiaal" },
] as const;

export type LibraryKind = (typeof LIBRARY_KINDS)[number]["id"];

export const DRAWING_KINDS = ["schets", "situatie", "plattegrond", "gevel", "overig"] as const;
