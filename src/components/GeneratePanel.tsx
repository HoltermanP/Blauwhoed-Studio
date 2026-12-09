"use client";

import { useState } from "react";
import type { StylePreset } from "../data/styles";
import { buildPrompt, generateImage } from "../lib/generator";
import { imageKey } from "../lib/imageCache";
import type { ImageLibrary } from "../hooks/useImageLibrary";

type Props = {
  open: boolean;
  onClose: () => void;
  style: StylePreset;
  library: ImageLibrary;
};

type SceneStatus = "idle" | "queued" | "running" | "done" | "error";

export function GeneratePanel({ open, onClose, style, library }: Props) {
  const [statuses, setStatuses] = useState<Record<number, SceneStatus>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [running, setRunning] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(
    new Set(style.scenes.map((_, i) => i))
  );

  if (!open) return null;

  const toggle = (i: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const runOne = async (i: number) => {
    const scene = style.scenes[i];
    setStatuses((s) => ({ ...s, [i]: "running" }));
    setErrors((e) => ({ ...e, [i]: "" }));
    try {
      const prompt = buildPrompt(style, scene);
      const result = await generateImage(imageKey(style.id, i), prompt, {
        size: scene.kind === "aerial" ? "2560x1328" : "2304x1536",
        area: scene.area,
        viewpoint: scene.viewpoint,
        quality: "max",
      });
      await library.saveImage(style.id, i, {
        dataUrl: result.dataUrl,
        prompt,
        createdAt: result.createdAt,
      }, !result.saveError);
      if (result.saveError) {
        throw new Error(
          `Wel gemaakt, niet in de database opgeslagen (${result.saveError})`
        );
      }
      setStatuses((s) => ({ ...s, [i]: "done" }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatuses((s) => ({ ...s, [i]: "error" }));
      setErrors((e) => ({ ...e, [i]: msg }));
    }
  };

  const runSelected = async () => {
    setRunning(true);
    const indices = Array.from(selected).sort((a, b) => a - b);
    setStatuses((s) => {
      const next = { ...s };
      indices.forEach((i) => (next[i] = "queued"));
      return next;
    });
    for (const i of indices) {
      // eslint-disable-next-line no-await-in-loop
      await runOne(i);
    }
    setRunning(false);
  };

  const generatedCount = style.scenes.filter((_, i) =>
    library.getImage(style.id, i)
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/45 backdrop-blur-sm p-4"
      onClick={running ? undefined : onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-black/10 flex items-start justify-between">
          <div>
            <div className="text-xs uppercase tracking-widest text-ink/55">
              Sfeerimpressies genereren
            </div>
            <h2 className="font-display text-2xl mt-0.5">{style.name}</h2>
            <p className="text-sm text-ink/60 mt-1">
              {generatedCount} van {style.scenes.length} scenes gegenereerd. Elk beeld
              wordt door <code className="text-[12px]">gpt-image-2.6-sunburst</code> gemaakt op{" "}
              <span className="font-semibold">max</span> kwaliteit. De
              vogelvlucht en de uitsneden bewerken het Forma-sfeerbeeld (zelfde camera).
              De scenes op ooghoogte zijn nieuwe standpunten: daar leidt het model de
              gevels af uit je tekeningen, dus de geometrie is een benadering.
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={running}
            className="h-9 w-9 rounded-md grid place-items-center hover:bg-black/5 disabled:opacity-30"
            aria-label="Sluiten"
          >
            ✕
          </button>
        </div>

        <div className="px-6 py-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {style.scenes.map((scene, i) => {
              const status = statuses[i] ?? "idle";
              const existing = library.getImage(style.id, i);
              const isSel = selected.has(i);
              return (
                <div
                  key={i}
                  className={`rounded-xl border p-3 flex gap-3 transition ${
                    isSel ? "border-ink/40 bg-cream" : "border-black/10"
                  }`}
                >
                  <label className="shrink-0 flex items-start pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSel}
                      onChange={() => toggle(i)}
                      disabled={running}
                      className="h-4 w-4 accent-black"
                    />
                  </label>
                  <div className="h-16 w-24 shrink-0 rounded-md overflow-hidden bg-cream grid place-items-center">
                    {existing ? (
                      <img
                        src={existing.dataUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] uppercase tracking-widest text-ink/40">
                        —
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-semibold text-ink/55 flex items-center gap-2">
                      <span>Scene {String(i + 1).padStart(2, "0")}</span>
                      {scene.kind === "aerial" && (
                        <span
                          className="rounded-sm px-1.5 py-0.5 text-[9px] uppercase tracking-widest font-bold text-white"
                          style={{ background: style.accent }}
                        >
                          3D
                        </span>
                      )}
                    </div>
                    <div className="text-sm leading-snug mt-0.5">{scene.text}</div>
                    <div className="mt-1 text-[11px]">
                      {status === "idle" && existing && (
                        <span className="text-moss">In bibliotheek ✓</span>
                      )}
                      {status === "idle" && !existing && (
                        <span className="text-ink/45">Nog niet gegenereerd</span>
                      )}
                      {status === "queued" && (
                        <span className="text-ink/55">In de wachtrij…</span>
                      )}
                      {status === "running" && (
                        <span className="text-clay">Bezig met genereren…</span>
                      )}
                      {status === "done" && (
                        <span className="text-moss">Klaar ✓</span>
                      )}
                      {status === "error" && (
                        <span className="text-red-700">
                          Fout: {errors[i] ?? "onbekend"}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => runOne(i)}
                    disabled={running || status === "running"}
                    className="self-center text-xs px-2 py-1 rounded-md border border-black/10 hover:bg-black/5 disabled:opacity-30"
                  >
                    {existing ? "Opnieuw" : "Genereer"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-black/10 flex items-center justify-between">
          <div className="text-xs text-ink/55">
            {selected.size} geselecteerd · stuur naar OpenAI ({style.name})
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              disabled={running}
              className="rounded-full px-3 py-1.5 text-sm hover:bg-black/5 disabled:opacity-30"
            >
              Sluiten
            </button>
            <button
              onClick={runSelected}
              disabled={running || selected.size === 0}
              className="rounded-full px-4 py-1.5 text-sm font-semibold bg-ink text-cream disabled:opacity-30"
            >
              {running ? "Bezig…" : `Genereer geselecteerd (${selected.size})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
