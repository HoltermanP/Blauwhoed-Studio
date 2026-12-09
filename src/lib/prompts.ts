import type { StylePreset, Scene } from "../data/styles";
import { project } from "../data/project";
import { VIEWPOINTS } from "../data/viewpoints";
import { layouts, roomArea } from "../data/layouts";

const PROJECT_BLURB = `"${project.name}" by Dutch developer Blauwhoed: six low-rise apartment buildings of three storeys with FLAT grey-green roofs (sedum), vertical timber cladding and stepped volumes with a central gallery, arranged around a central green courtyard with a communal building (WIJK gebouw), small timber sheds and a car park along one edge, in flat Dutch polder landscape.`;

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
    `This is a photorealistic re-lighting and styling pass, not a new design. Keep the exact camera position, focal length, framing and perspective. Do not zoom, rotate or move. Every building, shed, roof outline, window, balcony, road, path, ditch, field boundary and parking bay must stay at the same pixel position with the same shape and size. Refine surfaces and detail but add no new structures.`,
    `Change only light, sky tones, season, weather, the colour and density of low planting, and add small people or loose objects on existing open ground, at the correct scale for this height.`,
    `Scene: ${scene.text}. Mood: "${style.name}", ${style.vibe}, for ${style.audience}.`,
    `Remove any logo or text label.`,
    NEGATIVES,
  ].join(" ");
}

function groundPrompt(style: StylePreset, scene: Scene): string {
  const vp = VIEWPOINTS[scene.viewpoint!];
  return [
    `Generate a single photorealistic, tack-sharp photograph of ${PROJECT_BLURB}`,
    `CAMERA: ${vp.text}`,
    `The first attached image is a 3D aerial view of the whole development and the second is an enlarged detail of the area around the camera. They are binding for architecture and layout: building shapes, three storeys, flat grey-green roofs, vertical timber cladding, balcony and window rhythm, and the positions of paths, lawns and sheds. Reconstruct the view from this camera position consistent with those images. Invent nothing structural: no extra buildings, extra storeys, canopies or pitched roofs. Ignore any logo, label or colour coding in the images.`,
    `SUBJECT AND THEME: ${scene.text}. This is the focus of the image. Place the people, activity and props in the foreground and make the theme "${style.name}" (${style.vibe}, for ${style.audience}) unmistakable through them, the planting, the light and the colours. The architecture supports the scene and stays recognisably the same design.`,
    `Real camera photograph: full-frame, 35 mm lens, shallow depth of field only in the immediate foreground, crisp materials (timber boards, glass reflections, leaves, gravel), natural contrast and true-to-life colour. No haze, blur or render look.`,
    NEGATIVES,
  ].join(" ");
}

export function buildEditPrompt(style: StylePreset, scene: Scene): string {
  return scene.viewpoint ? groundPrompt(style, scene) : editPrompt(style, scene);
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
  const l = layouts[type.code];
  const name = (id: string) => l.rooms.find((r) => r.id === id)!.name;
  const rooms = l.rooms
    .map(
      (r) =>
        `the ${r.colorName} area is "${r.name}" (${roomArea(r).toFixed(1).replace(".", ",")} m², furnish with: ${l.notes[r.id]})`
    )
    .join("; ");
  const doors = l.doors.map(([a, b]) => `${name(a)} to ${name(b)}`).join("; ");
  const open = l.open.map(([a, b]) => `${name(a)} and ${name(b)}`).join("; ");
  const seniors =
    style.id === "senioren"
      ? " Life-cycle proof: doors 90 cm wide, no thresholds, walk-in shower with grab bars, free turning circle of 150 cm in the bathroom."
      : "";
  return [
    `Redraw the attached schematic as a finished, professional 2D floor plan of one apartment (${type.size} m², type "${type.code}") for a high-end Dutch real-estate brochure.`,
    `The schematic is binding. Keep every wall, room proportion, window and door position exactly where it is. The thick black outline is the outer wall, the blue bars are windows, the red bar is the front door, and the dashed pale-green rectangle above is the balcony (Balkon). Colours: ${rooms}.`,
    `Door swings: draw a door with a swing arc between ${doors}. These pairs have no wall between them, only an open passage: ${open}. Draw no other doors.${seniors}`,
    `Drawing style: warm off-white background (${style.bg}), walls as solid dark fills about 12 cm thick, windows as thin double lines in the wall, doors with an arc. Replace the colour coding with a very subtle floor tint; use the accent colour "${style.accent}" only for the living-room floor. Redraw the blue window bars as a gap in the wall with a thin double line, and the red bar as a door opening with a swing arc into the hall; no blue or red may remain in the final drawing. Furniture as clean line symbols, not photographic.`,
    `Labels in Dutch with the room name and its area in m², exactly as given in this prompt, in a clean sans-serif font. Heading above the plan: "${type.code} · ${type.size} m²". No north arrow, no scale bar, no dimensions.`,
    `Orthographic top-down view, centred, with a small margin. NO 3D, NO shadows, NO people, NO extra rooms, NO changes to the layout, NO colour-coding left visible.`,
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
