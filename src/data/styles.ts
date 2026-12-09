import type { AreaId } from "./areas";
import type { ViewpointId } from "./viewpoints";
export type StyleId =
  | "groen"
  | "jong"
  | "senioren"
  | "stadswijk"
  | "landelijk"
  | "duurzaam";

export type SceneKind = "photo" | "aerial";

export type Scene = {
  kind: SceneKind;
  text: string;
  /** Uitsnede van de vogelvlucht die bewerkt wordt (zelfde camera). */
  area?: AreaId;
  /** Nieuw camerastandpunt op de grond, afgeleid uit de tekeningen. */
  viewpoint?: ViewpointId;
};

export type StylePreset = {
  id: StyleId;
  name: string;
  short: string;
  audience: string;
  vibe: string;
  // Colors
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  // CSS filter applied to base Forma imagery to evoke the mood
  imageFilter: string;
  // Color overlay blended over imagery (rgba)
  overlay: string;
  overlayBlend: React.CSSProperties["mixBlendMode"];
  // Subtle texture name (handled via inline gradient backgrounds)
  texture: "leaves" | "concrete" | "linen" | "grain" | "dots" | "mesh";
  // Hero copy
  hero: {
    eyebrow: string;
    title: string;
    sub: string;
  };
  // Talking points
  bullets: string[];
  // Scenes: 6 beelden (kind photo, op de grond of een uitsnede) + 1 aerial 3D view (last entry). The aerial scene is
  // used as the architectural overview render in Brochure/Presentation/Website.
  scenes: Scene[];
  // Recommended typography pair
  fonts: { display: string; body: string };
};

export const styles: StylePreset[] = [
  {
    id: "groen",
    name: "Groene Familiewijk",
    short: "Veel groen, ruimte voor gezinnen",
    audience: "Jonge gezinnen, natuurliefhebbers",
    vibe: "Warm, lommerrijk, speels",
    bg: "#EFF1E7",
    surface: "#FAFBF4",
    ink: "#1B2918",
    muted: "#5D6B58",
    accent: "#5E8A3A",
    accent2: "#C7995A",
    imageFilter:
      "saturate(1.18) brightness(1.04) contrast(1.05) hue-rotate(-6deg)",
    overlay: "rgba(94, 138, 58, 0.18)",
    overlayBlend: "multiply",
    texture: "leaves",
    hero: {
      eyebrow: "Buiten Gewoon Wonen",
      title: "Wonen in een groene lus tussen weide en wijk",
      sub: "102 appartementen met de pluktuin als hart, een autoluwe binnenring en uitzicht op het open landschap.",
    },
    bullets: [
      "Pluktuin met kas centraal in de wijk",
      "Autoluw, met centraal parkeren aan de rand",
      "Alle blokken alzijdig — geen achterkanten",
      "Wandelroutes door bloemrijk grasland",
    ],
    scenes: [
      { kind: "photo", viewpoint: "pluktuin", text: "Kinderen oogsten tomaten in de pluktuin, een mand vol" },
      { kind: "photo", viewpoint: "polderrand", text: "Ochtendnevel boven het bloemrijke grasland, een gezin wandelt het pad op" },
      { kind: "photo", viewpoint: "wijkplein", text: "Buurtbarbecue op het plein voor het WIJK gebouw" },
      { kind: "photo", viewpoint: "ringpad", text: "Vader leert dochter fietsen op de binnenring" },
      { kind: "photo", viewpoint: "gevelwest", text: "Kinderen spelen in de bloemrijke berm voor de gevel, vlinders" },
      { kind: "photo", viewpoint: "gevelzuid", text: "Avondzon op de houten gevels, een gezin op het balkon" },
      {
        kind: "aerial",
        text: "Vogelvlucht 3D-weergave — het complete plan met lommerrijke lanen en de pluktuin als groen hart",
      },
    ],
    fonts: { display: "Fraunces", body: "Inter" },
  },
  {
    id: "jong",
    name: "Jonge Wijk",
    short: "Sociaal, levendig, betaalbaar",
    audience: "Starters, jonge professionals, studenten",
    vibe: "Energiek, kleurrijk, gedeeld",
    bg: "#FFF5EC",
    surface: "#FFFFFF",
    ink: "#1A1430",
    muted: "#5B5072",
    accent: "#E0533B",
    accent2: "#F2B53A",
    imageFilter: "saturate(1.35) contrast(1.1) brightness(1.06)",
    overlay: "rgba(224, 83, 59, 0.16)",
    overlayBlend: "screen",
    texture: "dots",
    hero: {
      eyebrow: "Jouw eerste eigen plek",
      title: "Start hier — samen, scherp geprijsd, dichtbij de stad",
      sub: "60 compacte tot ruime appartementen vanaf 30 m², met een WIJK gebouw vol gedeelde voorzieningen.",
    },
    bullets: [
      "WIJK gebouw: deelauto, klusplek, café",
      "Coliving-vleugel met gedeelde keuken",
      "10 minuten op de fiets naar het centrum",
      "Compacte studio's vanaf 30 m²",
    ],
    scenes: [
      { kind: "photo", viewpoint: "wijkplein", text: "Vrienden delen pizza aan lange tafels voor het WIJK gebouw" },
      { kind: "photo", viewpoint: "laag", text: "Buurtfestival met DJ en dansende menigte op het centrale plein" },
      { kind: "photo", viewpoint: "schuurhoek", text: "Bakfietsen en fietsen bij de fietsenberging, buren in gesprek" },
      { kind: "photo", viewpoint: "wijkterras", text: "Werkochtend: laptops op het terras van het WIJK gebouw" },
      { kind: "photo", viewpoint: "gevelnoord", text: "Zomeravond met lichtsnoeren tussen de gevels, vrienden op een bankje" },
      { kind: "photo", viewpoint: "gevelwest", text: "Verhuisdag: twee starters met dozen bij de entree" },
      {
        kind: "aerial",
        text: "Vogelvlucht 3D-weergave — het complete plan met levendige binnenplaats en het WIJK gebouw als bruisende hub",
      },
    ],
    fonts: { display: "Fraunces", body: "Inter" },
  },
  {
    id: "senioren",
    name: "Wijk voor Senioren",
    short: "Rustig, toegankelijk, sociaal",
    audience: "Empty nesters, 65+, zorgvragers",
    vibe: "Geborgen, helder, kalm",
    bg: "#F4EFE6",
    surface: "#FAF7EF",
    ink: "#2A2520",
    muted: "#6B635A",
    accent: "#7A5A88",
    accent2: "#A88A5C",
    imageFilter: "saturate(0.92) contrast(0.98) brightness(1.05) sepia(0.08)",
    overlay: "rgba(122, 90, 136, 0.10)",
    overlayBlend: "multiply",
    texture: "linen",
    hero: {
      eyebrow: "Levensloopbestendig wonen",
      title:
        "Een veilige, lichte plek om te blijven wonen — met buren om de hoek",
      sub: "Gelijkvloerse appartementen rond een groene hof. Zorg dichtbij, ontmoeten in het WIJK gebouw.",
    },
    bullets: [
      "Drempelloze appartementen, brede deuren",
      "Zorg op afroep via het WIJK gebouw",
      "Veilige, autoluwe binnenhof",
      "Beweegtuin en jeu-de-boulesbaan",
    ],
    scenes: [
      { kind: "photo", viewpoint: "wijkplein", text: "Koffieochtend met een groep buren buiten bij het WIJK gebouw" },
      { kind: "photo", viewpoint: "ringpad", text: "Wandeling met rollator over de geveegde paden" },
      { kind: "photo", viewpoint: "pluktuin", text: "Buurvrouw verzorgt de pluktuin" },
      { kind: "photo", viewpoint: "laag", text: "Avondconcertje op het centrale plein, publiek op klapstoelen" },
      { kind: "photo", viewpoint: "wijkterras", text: "Leestafel in de zon bij het WIJK gebouw" },
      { kind: "photo", viewpoint: "gevelwest", text: "Kleinkinderen op bezoek, opa en oma op het gazon" },
      {
        kind: "aerial",
        text: "Vogelvlucht 3D-weergave — het complete plan met geborgen binnenhof en lichte, lage gevels",
      },
    ],
    fonts: { display: "Fraunces", body: "Inter" },
  },
  {
    id: "stadswijk",
    name: "Moderne Stadswijk",
    short: "Strak, urbaan, hoogwaardig",
    audience: "Stedelijke professionals, DINKs",
    vibe: "Architectonisch, scherp, geraffineerd",
    bg: "#E8E7E2",
    surface: "#FFFFFF",
    ink: "#0E1014",
    muted: "#5A5F66",
    accent: "#1C1F24",
    accent2: "#B0A18A",
    imageFilter: "saturate(0.78) contrast(1.18) brightness(1.0)",
    overlay: "rgba(14, 16, 20, 0.18)",
    overlayBlend: "multiply",
    texture: "concrete",
    hero: {
      eyebrow: "Architectuur op het platteland",
      title: "Een scherp ensemble van zes alzijdige blokken",
      sub: "Strakke geveltaal, ruime balkons, een autovrij hart. Dichtbij stad én bos.",
    },
    bullets: [
      "Zes alzijdige blokken — geen achterkanten",
      "Hoogwaardige materialisatie: baksteen, staal, hout",
      "Centraal parkeren onder de bomen",
      "Privé buitenruimte bij elk appartement",
    ],
    scenes: [
      { kind: "photo", viewpoint: "gevelwest", text: "Zonsondergang weerspiegelt in de kozijnen" },
      { kind: "photo", viewpoint: "gevelzuid", text: "Architectonische schaduwen op de gevel" },
      { kind: "photo", area: "ensemble", text: "Mistige ochtend boven het ensemble" },
      { kind: "photo", viewpoint: "gevelnoord", text: "Strakke entree in helder licht" },
      { kind: "photo", area: "blokOost", text: "Vogelvlucht in dramatisch tegenlicht" },
      { kind: "photo", viewpoint: "wijkplein", text: "Avondverlichting accentueert de massa, mensen op het plein" },
      {
        kind: "aerial",
        text: "Vogelvlucht 3D-weergave — het complete ensemble van zes alzijdige blokken in dramatisch tegenlicht",
      },
    ],
    fonts: { display: "Fraunces", body: "Inter" },
  },
  {
    id: "landelijk",
    name: "Landelijk Wonen",
    short: "Boerenerf, hout, ruwe materialen",
    audience: "Stadsverlaters, natuurmensen",
    vibe: "Aards, ambachtelijk, eerlijk",
    bg: "#EBE3D2",
    surface: "#F7F1E2",
    ink: "#2B2418",
    muted: "#6E5F47",
    accent: "#8B5A2B",
    accent2: "#566B3D",
    imageFilter:
      "saturate(0.95) contrast(1.05) brightness(1.02) sepia(0.18) hue-rotate(-8deg)",
    overlay: "rgba(139, 90, 43, 0.14)",
    overlayBlend: "multiply",
    texture: "grain",
    hero: {
      eyebrow: "Een erf om in te wonen",
      title: "Een hedendaags boerenerf, ingebed in het polderlandschap",
      sub: "Houten gevels, lage daken, een gedeelde moestuin. Dichtbij de stad maar met de geur van vers gemaaid gras.",
    },
    bullets: [
      "Houten gevels en lage daklijnen",
      "Erfbeplanting met inheemse soorten",
      "Moestuin, kippenren en bijenkasten",
      "Een rustig erf, auto's aan de rand",
    ],
    scenes: [
      { kind: "photo", viewpoint: "pluktuin", text: "Ochtenddauw op de moestuinbedden" },
      { kind: "photo", viewpoint: "schuurhoek", text: "Open schuurdeuren bij de gedeelde werkplaats" },
      { kind: "photo", viewpoint: "ringpad", text: "Kinderen voeren de kippen na school" },
      { kind: "photo", viewpoint: "gevelzuid", text: "Zomerregen tikt op de platte daken, bewoners kijken vanaf hun balkon" },
      { kind: "photo", viewpoint: "wijkplein", text: "Maaltijd aan de lange tafel op het erf" },
      { kind: "photo", viewpoint: "laag", text: "Lichtjes tussen de bomen bij schemering" },
      {
        kind: "aerial",
        text: "Vogelvlucht 3D-weergave — het complete erf met houten gevels, moestuin en boomgaard in het polderlandschap",
      },
    ],
    fonts: { display: "Fraunces", body: "Inter" },
  },
  {
    id: "duurzaam",
    name: "Duurzaam & Biodivers",
    short: "Klimaatadaptief, circulair, biodivers",
    audience: "Eco-bewuste kopers, bredere doelgroep",
    vibe: "Verfijnd-natuurlijk, helder, hoopvol",
    bg: "#EAEFEA",
    surface: "#FBFCF8",
    ink: "#0F1F18",
    muted: "#4F6256",
    accent: "#2E7D5B",
    accent2: "#D49A4C",
    imageFilter: "saturate(1.1) contrast(1.04) brightness(1.05) hue-rotate(2deg)",
    overlay: "rgba(46, 125, 91, 0.14)",
    overlayBlend: "multiply",
    texture: "mesh",
    hero: {
      eyebrow: "Een wijk die teruggeeft aan het landschap",
      title: "Circulair, klimaatadaptief, en aantoonbaar biodivers",
      sub: "Houtbouw, regenwater op het maaiveld, en 60% meer biodiversiteit dan een gangbare wijk.",
    },
    bullets: [
      "Houtbouw met biobased gevelafwerking",
      "Wadi's en greppels vangen al het regenwater",
      "Geen gas — collectief warmtenet op bodemenergie",
      "+60% biodiversiteit door inheemse beplanting",
    ],
    scenes: [
      { kind: "photo", viewpoint: "ringpad", text: "Regenbui over de groene hof, kinderen in laarzen" },
      { kind: "photo", viewpoint: "polderrand", text: "Bijen en bloei in de bermen" },
      { kind: "photo", viewpoint: "laag", text: "Zonsopkomst boven het WIJK gebouw" },
      { kind: "photo", viewpoint: "pluktuin", text: "Buurtbewoners bekijken insecten in de pluktuin" },
      { kind: "photo", viewpoint: "gevelwest", text: "Sneeuwval op de houten gevels" },
      { kind: "photo", viewpoint: "polderrand", text: "Kinderen op ontdekkingstocht in het gras" },
      {
        kind: "aerial",
        text: "Vogelvlucht 3D-weergave — het complete plan met wadi's en biodiverse randen",
      },
    ],
    fonts: { display: "Fraunces", body: "Inter" },
  },
];

export const stylesById = Object.fromEntries(styles.map((s) => [s.id, s])) as Record<
  StyleId,
  StylePreset
>;
