import type { StylePreset, Scene } from "../data/styles";
import { project } from "../data/project";

const PROJECT_BLURB = `"${project.name}" by Dutch developer Blauwhoed: a small residential development of approximately 6 low-rise apartment buildings (3 to 4 storeys), arranged loosely around a central green courtyard that contains a community vegetable garden (pluktuin) and a small communal building. The architecture is contemporary but warm — brick or wood facades, pitched or shed roofs, generous balconies. The buildings are "alzijdig" — they have no back sides. The site is surrounded by Dutch polder landscape: flat grassland with ditches and mature trees, a bordering village on one side, open farmland on the other.`;

const NEGATIVES =
  "Strict negative constraints: NO text, NO logos, NO captions, NO labels, NO annotations, NO arrows, NO floorplan overlay, NO architectural drawing or blueprint look, NO diagrammatic colored block-massing, NO sketch lines, NO watermark.";

function photoPrompt(style: StylePreset, sceneText: string): string {
  return [
    `Generate a single photorealistic professional photograph of ${PROJECT_BLURB}`,
    `Use the attached reference images to match exactly: the architectural style and massing of the buildings, the roof shapes, the number and arrangement of the blocks around the green courtyard, the scale of the development, and the surrounding Dutch polder landscape. Treat the references as the ground truth for layout and architecture.`,
    `Convert the reference style from rendering/diagram into a fully photorealistic photograph. Render real building materials (brick, wood, glass), real foliage, real Dutch sky, realistic atmospheric perspective, accurate shadows, depth of field where natural, and lifelike people if they appear in the scene.`,
    `Atmosphere preset: "${style.name}" — ${style.short}. Mood: ${style.vibe}. Intended audience: ${style.audience}.`,
    `Specific scene to render: ${sceneText}.`,
    `Camera and style: high-end Dutch real-estate brochure photography. Either eye-level human perspective or a low aerial drone perspective, whichever best fits the scene. Natural golden-hour or soft daylight. Sharp focus, realistic colour grading, no HDR over-processing.`,
    NEGATIVES,
    `Output must be a pure photograph.`,
  ].join(" ");
}

function aerialPrompt(style: StylePreset, sceneText: string): string {
  return [
    `Generate a single photorealistic AERIAL 3D architectural visualization of ${PROJECT_BLURB}`,
    `CAMERA: low aerial drone perspective at approximately 45 degrees from horizontal, looking down at the ENTIRE development. The whole site fits in the frame, similar to the framing of the attached reference aerial render. NO ground-level perspective. NO interior. The viewer is above and to one side, seeing all six blocks, the central courtyard with pluktuin, and the surrounding polder landscape in one frame.`,
    `Use the attached reference images as the ground truth for: number of buildings (six blocks), their loose arrangement around the central green courtyard, the roof shapes, the orientation toward the village on one side and farmland on the other, and the overall site scale.`,
    `Render the buildings as real photographed architecture — actual brick, wood, and glass, with real foliage and real Dutch sky — NOT as colored solid massing or schematic blocks. The result should look like a high-end architectural visualization from a leading European architecture firm (MVRDV, Mecanoo, KCAP style): photorealistic, slightly cinematic, with accurate shadows and atmospheric perspective.`,
    `Atmosphere preset: "${style.name}" — ${style.short}. Mood: ${style.vibe}.`,
    `Specific framing notes: ${sceneText}.`,
    NEGATIVES,
    `Output must be a single coherent photorealistic 3D aerial render of the complete site.`,
  ].join(" ");
}

export function buildEditPrompt(style: StylePreset, scene: Scene): string {
  return scene.kind === "aerial"
    ? aerialPrompt(style, scene.text)
    : photoPrompt(style, scene.text);
}

export const buildPrompt = buildEditPrompt;

export type HousingType = {
  code: string;
  size: number;
  units: number;
};

export function buildFloorPlanPrompt(
  style: StylePreset,
  type: HousingType
): string {
  const layout = describeLayout(type, style);
  return [
    `Generate a clean 2D architectural floor plan drawing (top-down orthographic view) of one single apartment.`,
    `Apartment specifications: ${type.size} m² gross floor area, "${type.code}" unit in the residential development "${project.name}".`,
    `Target audience and lifestyle: ${style.audience} (${style.short}, ${style.vibe}). ${layout}`,
    `Drawing style: a modern architectural floor plan in the style of high-end real-estate brochures. Clean black line work on a warm off-white background (${style.bg}). Walls drawn as solid filled black strokes (~12 cm thick walls). Windows shown as thin double parallel lines breaking the wall. Doors shown with an arc indicating swing direction. Simple symbolic furniture (sofa, bed, dining table, kitchen counter, toilet, shower) drawn as line illustrations, NOT photorealistic. Subtle accent color "${style.accent}" used only for the floor of the living area or for a single highlight (e.g. balcony or terrace).`,
    `Include clearly labelled rooms in Dutch (Woonkamer, Keuken, Slaapkamer 1, Slaapkamer 2 if applicable, Badkamer, Berging, Balkon/Terras). Use a clean sans-serif font for labels. Include a small "N" north arrow in one corner and an indicative scale bar at the bottom. Include the total floor area "${type.size} m²" as a heading at the top.`,
    `Composition: the apartment plan is centred in the frame with a small margin. Orthographic top-down view, perfectly square to the page. NO 3D perspective, NO shadows, NO photographic textures. Pure technical line drawing.`,
    `Negative constraints: NO photorealism, NO furniture renderings, NO people, NO multiple floors, NO site plan, NO building exterior, NO 3D isometric, NO false annotations, NO fake dimensions, NO arrows pointing nowhere.`,
  ].join(" ");
}

export function buildInteriorPrompt(
  style: StylePreset,
  type: HousingType
): string {
  const space = describeInteriorSpace(type);
  const decor = describeInteriorDecor(style);
  return [
    `Generate a single photorealistic interior photograph of the main living area of one apartment in the new Dutch residential development "${project.name}" by Blauwhoed.`,
    `Apartment specifications: ${type.size} m² ${type.code} unit, intended for ${style.audience.toLowerCase()}. ${space}`,
    `Decor and atmosphere — "${style.name}" (${style.short}): ${decor}`,
    `Camera: eye-level (~1.5 m), wide-angle lens (24–28 mm equivalent), looking from the entry side toward the main window. Natural daylight pouring in from large floor-to-ceiling windows or a wide sliding door. Beyond the window: a hint of the Dutch polder landscape and the green courtyard with the pluktuin — not in sharp focus, just suggested.`,
    `Realism: photorealistic, real fabrics, real wood, real plants, accurate reflections on glass, soft shadows, subtle dust motes in sunbeams. Looks like a Dutch real-estate magazine spread (think Eigen Huis & Interieur, vtwonen).`,
    `Strict negative constraints: NO text, NO logos, NO captions, NO floor plan overlays, NO architectural drawings, NO 3D diagrams, NO people facing the camera (a back-turned silhouette is fine), NO photographer reflections, NO watermarks.`,
    `Output: pure photographic interior shot, ready for a real-estate brochure.`,
  ].join(" ");
}

function describeInteriorSpace(type: HousingType): string {
  if (type.size <= 35) {
    return "A compact studio (~30 m²): a combined living/sleeping space with a small open kitchen along one wall, a French balcony or large window, and a smart loft-bed alcove or sofa-bed. Tight but bright.";
  }
  if (type.size <= 50) {
    return "A 1-bedroom apartment (~46 m²): an open-plan living room with kitchen along one wall, dining area near the balcony door, and a partly visible doorway to the bedroom.";
  }
  if (type.size <= 65) {
    return "A 2-bedroom apartment (~57–61 m²): a generous living room with an L-shaped kitchen, dining table for four near the balcony, hallway visible toward bedrooms.";
  }
  return "A 3-bedroom family apartment (~76 m²): a spacious open living room with kitchen island, dining table for six, large balcony or terrace beyond a wide sliding door, signs of family life.";
}

function describeInteriorDecor(style: StylePreset): string {
  switch (style.id) {
    case "groen":
      return "Warm Scandinavian-Dutch family interior: oak flooring, wool throws, lots of indoor plants, kids' books on a low shelf, a basket of woven toys, framed children's drawings, hanging pendant light over dining table. Colour palette: warm whites, sage greens, terracotta accents.";
    case "jong":
      return "Vibrant young-adult interior: colourful rugs, vinyl records and a turntable, an IKEA-meets-vintage mix, a small desk in the corner with laptop and plants, lightstrings on the wall, posters in clip-frames. Bold accent colours.";
    case "senioren":
      return "Calm, light senior-friendly interior: low-pile carpet, comfortable reading chair with side table and lamp, framed art on the walls, bookshelves, a single classic-modern oak dining table, soft linens, generous walking space, no thresholds. Muted palette: cream, soft mauve, brushed brass.";
    case "stadswijk":
      return "Refined minimalist urban interior: design furniture (Vitra Eames chair, Hay sofa, Muuto pendant), monochrome palette with one strong accent, polished concrete or wide-plank oak floor, large abstract artwork, an espresso machine on the kitchen island.";
    case "landelijk":
      return "Earthy rural-modern interior: linen sofa, exposed wooden ceiling beams, ceramic vases with dried grasses, woven baskets, a heavy wooden dining table, terracotta tiles in the kitchen, soft natural daylight, a thick wool rug.";
    case "duurzaam":
      return "Biophilic sustainable interior: recycled-material furniture, lots of indoor plants and herbs in the kitchen, visible cross-laminated timber ceiling beams, a jute rug, natural linen curtains, a window-mounted bird-feeder visible outside, no plastic in view.";
    default:
      return "A warm, lived-in Dutch apartment interior with natural materials.";
  }
}

function describeLayout(type: HousingType, style: StylePreset): string {
  const small = type.size <= 35;
  const compact = type.size > 35 && type.size <= 50;
  const medium = type.size > 50 && type.size <= 65;
  const large = type.size > 65;

  let rooms: string;
  if (small) {
    rooms =
      "Studio layout: one combined living/sleeping space, an open kitchen, a compact bathroom with shower and toilet, a small storage closet, and a French balcony.";
  } else if (compact) {
    rooms =
      "One-bedroom apartment: living room with open kitchen, one separate bedroom, a bathroom with shower and toilet, a small storage closet, and a balcony.";
  } else if (medium) {
    rooms =
      "Two-bedroom apartment: living room with kitchen, two bedrooms (one larger, one smaller), a bathroom with shower and toilet, a storage closet, and a balcony or terrace.";
  } else if (large) {
    rooms =
      "Three-bedroom family apartment: spacious living room with open kitchen, three bedrooms, a bathroom with bathtub and a separate toilet, a storage/utility room, and a large balcony or terrace.";
  } else {
    rooms = "Standard apartment layout.";
  }

  const tweaks: string[] = [];
  if (style.id === "senioren") {
    tweaks.push(
      "Levensloopbestendig: all rooms on one level, no thresholds, wide doors (~90 cm), bathroom dimensioned for wheelchair turning circle, walk-in shower with grab bars, lever door handles."
    );
  }
  if (style.id === "duurzaam") {
    tweaks.push(
      "Sustainability features: a small mechanical ventilation closet, space for a heat-recovery unit, and an indicated PV inverter location."
    );
  }
  if (style.id === "jong" && small) {
    tweaks.push(
      "Efficient micro-living layout with a loft bed alcove or fold-down workspace."
    );
  }
  if (style.id === "stadswijk") {
    tweaks.push(
      "Refined urban layout: wide sliding doors to the balcony, kitchen island where space allows."
    );
  }
  return tweaks.length ? `${rooms} ${tweaks.join(" ")}` : rooms;
}
