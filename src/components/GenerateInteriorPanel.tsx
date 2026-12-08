"use client";

import { useState } from "react";
import type { StylePreset } from "../data/styles";
import { project } from "../data/project";
import { buildInteriorPrompt, generateInterior } from "../lib/generator";
import { interiorKey } from "../lib/imageCache";
import type { ImageLibrary } from "../hooks/useImageLibrary";

type Props = {
  open: boolean;
  onClose: () => void;
  style: StylePreset;
  library: ImageLibrary;
};

type Status = "idle" | "queued" | "running" | "done" | "error";

export function GenerateInteriorPanel({ open, onClose, style, library }: Props) {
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
      const prompt = buildInteriorPrompt(style, type);
      const result = await generateInterior(interiorKey(style.id, code), prompt, {
        size: "2304x1536",
        quality: "xhigh",
      });
      await library.saveInterior(style.id, code, {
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
    library.getInterior(style.id, p.code)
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
              Interieur sfeerimpressies genereren
            </div>
            <h2 className="font-display text-2xl mt-0.5">{style.name}</h2>
            <p className="text-sm text-ink/60 mt-1">
              {generatedCount} van {project.programme.length} interieurs gegenereerd voor
              deze stijl. Elk beeld toont de woonkamer + open keuken van het betreffende
              woningtype, ingericht voor {style.audience.toLowerCase()} in de sfeer{" "}
              <span className="font-semibold">{style.vibe.toLowerCase()}</span>. Output:{" "}
              <code className="text-[12px]">gpt-image-2.6-sunburst</code> xhigh, 2304×1536.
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
              const existing = library.getInterior(style.id, p.code);
              const plan = library.getFloor(style.id, p.code);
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
                  <div className="h-16 w-24 shrink-0 rounded-md overflow-hidden bg-cream grid place-items-center relative">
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
                    {plan && (
                      <div
                        className="absolute bottom-0 right-0 h-7 w-7 rounded-tl-md bg-white border border-black/10 overflow-hidden grid place-items-center"
                        title="Plattegrond aanwezig"
                      >
                        <img
                          src={plan.dataUrl}
                          alt=""
                          className="h-full w-full object-contain"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-semibold text-ink/55 flex items-center gap-2">
                      <span>Interieur {p.code}</span>
                      <span className="text-ink/40">·</span>
                      <span>{p.size} m²</span>
                      {plan && (
                        <span
                          className="rounded-sm px-1 py-0.5 text-[9px] uppercase tracking-widest text-white"
                          style={{ background: style.accent }}
                        >
                          plan klaar
                        </span>
                      )}
                    </div>
                    <div className="text-sm leading-snug mt-0.5">
                      {hintFor(p.size)}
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
            {selected.size} geselecteerd · interieur in stijl{" "}
            <span className="font-semibold">{style.name}</span>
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

function hintFor(size: number): string {
  if (size <= 35) return "Studio — woonkamer met sofa-bed, compacte keuken";
  if (size <= 50) return "1-kamer — open woonkamer/keuken, balkondeuren";
  if (size <= 65) return "2-kamer — eethoek, L-keuken, ruime zithoek";
  return "3-kamer gezinsappartement — eiland-keuken, eettafel voor zes";
}
