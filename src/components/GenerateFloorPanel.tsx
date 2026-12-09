"use client";

import { useState } from "react";
import type { StylePreset } from "../data/styles";
import { project } from "../data/project";
import { buildFloorPlanPrompt, generateFloorPlan } from "../lib/generator";
import { floorKey } from "../lib/imageCache";
import { layouts } from "../data/layouts";
import type { ImageLibrary } from "../hooks/useImageLibrary";

type Props = {
  open: boolean;
  onClose: () => void;
  style: StylePreset;
  library: ImageLibrary;
};

type Status = "idle" | "queued" | "running" | "done" | "error";

export function GenerateFloorPanel({ open, onClose, style, library }: Props) {
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [running, setRunning] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(
    new Set(project.programme.map((p) => p.code))
  );

  if (!open) return null;

  const toggle = (code: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  const runOne = async (code: string) => {
    const type = project.programme.find((p) => p.code === code);
    if (!type) return;
    setStatuses((s) => ({ ...s, [code]: "running" }));
    setErrors((e) => ({ ...e, [code]: "" }));
    try {
      const prompt = buildFloorPlanPrompt(style, type);
      const result = await generateFloorPlan(floorKey(style.id, code), prompt, {
        size: "1920x1920",
        quality: "xhigh",
        layout: code,
      });
      await library.saveFloor(style.id, code, {
        dataUrl: result.dataUrl,
        prompt,
        createdAt: result.createdAt,
      }, !result.saveError);
      if (result.saveError) {
        throw new Error(
          `Wel gemaakt, niet in de database opgeslagen (${result.saveError})`
        );
      }
      setStatuses((s) => ({ ...s, [code]: "done" }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatuses((s) => ({ ...s, [code]: "error" }));
      setErrors((e) => ({ ...e, [code]: msg }));
    }
  };

  const runSelected = async () => {
    setRunning(true);
    const codes = Array.from(selected);
    setStatuses((s) => {
      const next = { ...s };
      codes.forEach((c) => (next[c] = "queued"));
      return next;
    });
    for (const c of codes) {
      // eslint-disable-next-line no-await-in-loop
      await runOne(c);
    }
    setRunning(false);
  };

  const generatedCount = project.programme.filter((p) =>
    library.getFloor(style.id, p.code)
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
              Plattegronden genereren
            </div>
            <h2 className="font-display text-2xl mt-0.5">{style.name}</h2>
            <p className="text-sm text-ink/60 mt-1">
              {generatedCount} van {project.programme.length} plattegronden gegenereerd
              voor deze stijl. Elke run produceert een 2D plattegrond (top-down,
              gelabelde ruimtes in NL) afgestemd op {style.audience.toLowerCase()}.
              De indeling per type
              is vooraf ontworpen (alle ruimtes sluiten aan, slaapkamers via de hal, oppervlakten
              tellen op); het model tekent die uit en verschuift niets. Het blijft een voorstel,
              geen tekening van de architect.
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
            {project.programme.map((p) => {
              const status = statuses[p.code] ?? "idle";
              const existing = library.getFloor(style.id, p.code);
              const isSel = selected.has(p.code);
              return (
                <div
                  key={p.code}
                  className={`rounded-xl border p-3 flex gap-3 transition ${
                    isSel ? "border-ink/40 bg-cream" : "border-black/10"
                  }`}
                >
                  <label className="shrink-0 flex items-start pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSel}
                      onChange={() => toggle(p.code)}
                      disabled={running}
                      className="h-4 w-4 accent-black"
                    />
                  </label>
                  <div className="h-16 w-24 shrink-0 rounded-md overflow-hidden bg-cream grid place-items-center">
                    {existing ? (
                      <img
                        src={existing.dataUrl}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] uppercase tracking-widest text-ink/40">
                        —
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-semibold text-ink/55 flex items-center gap-2">
                      <span>Woningtype {p.code}</span>
                      <span className="text-ink/40">·</span>
                      <span>{p.size} m²</span>
                      <span className="text-ink/40">·</span>
                      <span>{p.units} woningen</span>
                    </div>
                    <div className="text-sm leading-snug mt-0.5">
                      {layoutSummary(p.code)}
                    </div>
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
                          Fout: {errors[p.code] ?? "onbekend"}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => runOne(p.code)}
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
            {selected.size} geselecteerd · OpenAI <code>gpt-image-2.6-sunburst</code>, 1920×1920,
            xhigh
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

function layoutSummary(code: string): string {
  const rooms = layouts[code]?.rooms ?? [];
  const bedrooms = rooms.filter((r) => r.id.startsWith("slaap")).length;
  return bedrooms > 1
    ? `${bedrooms} slaapkamers, woonkamer met keuken, badkamer, berging, balkon`
    : "Woon- en slaapruimte, keuken, badkamer, balkon";
}
