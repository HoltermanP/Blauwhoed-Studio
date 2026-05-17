import type { CSSProperties } from "react";
import type { StylePreset } from "../data/styles";
import type { CachedImage } from "../lib/imageCache";
import { hexToRgba } from "../lib/textures";

type Props = {
  image: CachedImage | undefined;
  style: StylePreset;
  sceneLabel?: string;
  className?: string;
  rounded?: string;
  aspect?: string;
  onClickGenerate?: () => void;
  placeholderText?: string;
  vignette?: boolean;
};

/**
 * Shows a generated photorealistic sfeerimpressie. If no image yet,
 * shows a tasteful placeholder in the style's palette.
 * NEVER falls back to Forma drawings — those belong in the Studio input panel only.
 */
export function GeneratedImage({
  image,
  style,
  sceneLabel,
  className = "",
  rounded = "rounded-2xl",
  aspect,
  onClickGenerate,
  placeholderText,
  vignette = false,
}: Props) {
  const wrapperStyle: CSSProperties = {
    aspectRatio: aspect ?? undefined,
  };

  if (image) {
    return (
      <div
        className={`relative overflow-hidden h-full w-full ${rounded} ${className}`}
        style={wrapperStyle}
      >
        <img
          src={image.dataUrl}
          alt={sceneLabel ?? ""}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {vignette && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(120% 80% at 50% 50%, transparent 60%, ${hexToRgba(
                style.ink,
                0.3
              )} 100%)`,
            }}
          />
        )}
      </div>
    );
  }

  // Placeholder — use div+role=button so this can safely live inside another button.
  return (
    <div
      role={onClickGenerate ? "button" : undefined}
      tabIndex={onClickGenerate ? 0 : undefined}
      onClick={(e) => {
        if (!onClickGenerate) return;
        e.stopPropagation();
        onClickGenerate();
      }}
      className={`group relative overflow-hidden h-full w-full ${rounded} ${className} text-left`}
      style={{
        ...wrapperStyle,
        background: `linear-gradient(135deg, ${hexToRgba(
          style.accent,
          0.16
        )}, ${hexToRgba(style.accent2, 0.16)})`,
        color: style.ink,
        cursor: onClickGenerate ? "pointer" : "default",
      }}
    >
      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: `radial-gradient(${hexToRgba(style.ink, 0.1)} 1px, transparent 1px)`,
          backgroundSize: "12px 12px",
        }}
      />
      <div className="absolute inset-0 grid place-items-center p-6 text-center">
        <div>
          <div
            className="mx-auto h-12 w-12 rounded-full grid place-items-center text-white font-semibold mb-3"
            style={{ background: style.accent }}
          >
            ✦
          </div>
          <div
            className="text-[10px] uppercase tracking-[0.25em] font-semibold"
            style={{ color: style.muted }}
          >
            Sfeerimpressie
          </div>
          <div className="font-display text-lg mt-1 leading-tight max-w-[26ch]">
            {sceneLabel ?? placeholderText ?? "Nog te genereren"}
          </div>
          {onClickGenerate && (
            <div
              className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest opacity-80 group-hover:opacity-100"
              style={{ color: style.accent }}
            >
              Genereer met AI →
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
