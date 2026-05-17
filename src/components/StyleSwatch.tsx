import type { StylePreset } from "../data/styles";

type Props = {
  style: StylePreset;
  active?: boolean;
  onClick?: () => void;
};

export function StyleSwatch({ style, active, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      className={`group w-full text-left rounded-xl border transition-all p-3 ${
        active
          ? "border-ink shadow-[0_8px_24px_-12px_rgba(0,0,0,0.3)] bg-white"
          : "border-black/10 hover:border-black/30 bg-white/60"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="flex -space-x-1">
          <span
            className="h-7 w-7 rounded-full border-2 border-white shadow"
            style={{ background: style.accent }}
          />
          <span
            className="h-7 w-7 rounded-full border-2 border-white shadow"
            style={{ background: style.accent2 }}
          />
          <span
            className="h-7 w-7 rounded-full border-2 border-white shadow"
            style={{ background: style.bg }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-ink truncate">{style.name}</div>
          <div className="text-xs text-ink/60 truncate">{style.short}</div>
        </div>
      </div>
    </button>
  );
}
