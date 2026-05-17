import type { StylePreset } from "../data/styles";

export function textureCss(style: StylePreset): React.CSSProperties {
  const a = hexToRgba(style.accent, 0.08);
  const b = hexToRgba(style.accent2, 0.1);
  switch (style.texture) {
    case "leaves":
      return {
        backgroundImage: `radial-gradient(${a} 1px, transparent 1px), radial-gradient(${b} 1px, transparent 1px)`,
        backgroundSize: "32px 32px, 64px 64px",
        backgroundPosition: "0 0, 16px 16px",
      };
    case "dots":
      return {
        backgroundImage: `radial-gradient(${hexToRgba(style.accent, 0.16)} 2px, transparent 2px)`,
        backgroundSize: "22px 22px",
      };
    case "linen":
      return {
        backgroundImage: `repeating-linear-gradient(45deg, ${a} 0 1px, transparent 1px 6px), repeating-linear-gradient(-45deg, ${a} 0 1px, transparent 1px 6px)`,
      };
    case "grain":
      return {
        backgroundImage: `radial-gradient(${hexToRgba(style.accent, 0.05)} 1px, transparent 1px)`,
        backgroundSize: "3px 3px",
      };
    case "mesh":
      return {
        backgroundImage: `linear-gradient(${a} 1px, transparent 1px), linear-gradient(90deg, ${a} 1px, transparent 1px)`,
        backgroundSize: "28px 28px",
      };
    case "concrete":
    default:
      return {
        backgroundImage: `radial-gradient(circle at 30% 20%, ${a}, transparent 40%), radial-gradient(circle at 70% 80%, ${b}, transparent 50%)`,
      };
  }
}

export function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
