import type { CSSProperties } from "react";
import type { StylePreset } from "../data/styles";
import { hexToRgba } from "../lib/textures";

type Props = {
  src: string;
  alt?: string;
  style: StylePreset;
  className?: string;
  rounded?: string;
  cover?: boolean;
  vignette?: boolean;
  aspect?: string;
};

/**
 * Renders a Forma screenshot re-styled to match a sfeerimpressie preset.
 * Layers: base image (filtered) → color overlay (mix-blend) → gradient lighting → optional vignette.
 */
export function SfeerImage({
  src,
  alt = "",
  style,
  className = "",
  rounded = "rounded-2xl",
  cover = true,
  vignette = true,
  aspect,
}: Props) {
  const wrapperStyle: CSSProperties = {
    aspectRatio: aspect ?? undefined,
  };
  const imageStyle: CSSProperties = {
    filter: style.imageFilter,
    objectFit: cover ? "cover" : "contain",
  };
  const overlayStyle: CSSProperties = {
    background: style.overlay,
    mixBlendMode: style.overlayBlend,
  };
  const lightStyle: CSSProperties = {
    background: `radial-gradient(120% 80% at 30% 0%, ${hexToRgba(
      style.accent2,
      0.22
    )}, transparent 60%), radial-gradient(80% 60% at 80% 100%, ${hexToRgba(
      style.accent,
      0.25
    )}, transparent 60%)`,
    mixBlendMode: "soft-light",
  };
  const vignetteStyle: CSSProperties = {
    background: `radial-gradient(120% 80% at 50% 50%, transparent 55%, ${hexToRgba(
      style.ink,
      0.35
    )} 100%)`,
  };

  return (
    <div
      className={`relative overflow-hidden h-full w-full ${rounded} ${className}`}
      style={wrapperStyle}
    >
      <img src={src} alt={alt} className="absolute inset-0 h-full w-full" style={imageStyle} />
      <div className="absolute inset-0 pointer-events-none" style={overlayStyle} />
      <div className="absolute inset-0 pointer-events-none" style={lightStyle} />
      {vignette && (
        <div className="absolute inset-0 pointer-events-none" style={vignetteStyle} />
      )}
    </div>
  );
}
