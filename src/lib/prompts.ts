import type { StylePreset, Scene } from "../data/styles";
import { project } from "../data/project";

const PROJECT_BLURB = `"${project.name}" by Dutch developer Blauwhoed: six low-rise apartment buildings of three storeys with FLAT roofs, vertical timber cladding and stepped volumes with a central gallery, arranged around a central green courtyard with a communal building (WIJK gebouw), small timber sheds and a car park along one edge, in flat Dutch polder landscape.`;

const NEGATIVES =
  "Strict negative constraints: NO pitched, gabled or shed roofs, NO extra or missing buildings, NO added storeys, extensions or canopies, NO text, NO logos, NO captions, NO labels, NO arrows, NO watermark.";

function editPrompt(style: StylePreset, scene: Scene): string {
  const subject =
    scene.kind === "aerial"
      ? "an aerial image"
      : "an enlarged detail of an aerial image";
  return [
    `Edit the attached image, ${subject} of ${PROJECT_BLURB}`,
    `The result must look like a real, tack-sharp drone photograph taken with a full-frame camera, not a 3D render or an upscaled screenshot. The input is soft and washed out: resolve it into crisp detail, with individual timber boards, window frames, glass reflections, balcony railings, roof surface texture, separate leaves and grass, hard clean edges, deep focus, natural contrast and rich true-to-life colour. No haze, blur, noise or painterly smoothing.`,
    `This is a photorealistic re-lighting and styling pass, not a new design. Keep the exact camera position, focal length, framing and perspective. Do not zoom, rotate or move to ground level. Every building, shed, roof outline, window, balcony, road, path, ditch, field boundary and parking bay must stay at the same pixel position with the same shape and size. Refine surfaces and detail but add no new structures.`,
    `Change only light, sky tones, season, weather, the colour and density of low planting, and add small people or loose objects on existing open ground, at the correct scale for this height.`,
    `Scene: ${scene.text}. Mood: "${style.name}", ${style.vibe}, for ${style.audience}.`,
    `Remove any logo or text label.`,
    NEGATIVES,
  ].join(" ");
}

export function buildEditPrompt(style: StylePreset, scene: Scene): string {
  return editPrompt(style, scene);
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
