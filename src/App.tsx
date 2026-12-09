"use client";

import { useState } from "react";
import { styles, stylesById, type StyleId } from "./data/styles";
import { project, views } from "./data/project";
import { StyleSwatch } from "./components/StyleSwatch";
import { GeneratePanel } from "./components/GeneratePanel";
import { GenerateFloorPanel } from "./components/GenerateFloorPanel";
import { GenerateInteriorPanel } from "./components/GenerateInteriorPanel";
import { Studio } from "./views/Studio";
import { Brochure } from "./views/Brochure";
import { Website } from "./views/Website";
import { Presentation } from "./views/Presentation";
import { useImageLibrary } from "./hooks/useImageLibrary";

type Mode = "studio" | "brochure" | "website" | "presentation";

const modes: { id: Mode; label: string; description: string; icon: string }[] = [
  { id: "studio", label: "Studio", description: "Stijl & beelden beheren", icon: "▢" },
  { id: "brochure", label: "Brochure", description: "Magazine — print-klaar", icon: "▤" },
  { id: "website", label: "Website", description: "Marketing-site preview", icon: "▥" },
  {
    id: "presentation",
    label: "Presentatie",
    description: "Grote visuele weergave",
    icon: "▦",
  },
];

export default function App() {
  const [mode, setMode] = useState<Mode>("studio");
  const [styleId, setStyleId] = useState<StyleId>("groen");
  const [viewId, setViewId] = useState<string>("sfeerbeeld");
  const [sceneIndex, setSceneIndex] = useState<number>(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [floorOpen, setFloorOpen] = useState(false);
  const [interiorOpen, setInteriorOpen] = useState(false);

  const library = useImageLibrary();
  const style = stylesById[styleId];

  const openGenerate = () => setGenerateOpen(true);
  const openFloors = () => setFloorOpen(true);
  const openInteriors = () => setInteriorOpen(true);

  return (
    <div className="h-screen w-screen flex bg-cream text-ink">
      <aside
        className={`shrink-0 border-r border-black/10 bg-cream transition-[width] duration-300 ease-out ${
          sidebarOpen ? "w-[320px]" : "w-0"
        } overflow-hidden`}
      >
        <div className="h-full w-[320px] flex flex-col">
          <div className="px-5 pt-5 pb-4 border-b border-black/10">
            <div className="flex items-center gap-2">
              <span
                className="h-8 w-8 rounded-md grid place-items-center text-white font-bold"
                style={{ background: "#10130E" }}
              >
                B
              </span>
              <div className="leading-tight">
                <div className="font-display text-lg">Blauwhoed Studio</div>
                <div className="text-xs text-ink/60">
                  Forma → AI sfeerimpressies → output
                </div>
              </div>
            </div>
            <a
              href="/projecten"
              className="mt-3 block rounded-md border border-black/10 bg-white px-3 py-2 text-xs hover:border-moss"
            >
              Ontwerpstudio: projecten en bibliotheek →
            </a>
            <div className="mt-4 rounded-lg bg-white p-3 border border-black/5">
              <div className="text-[10px] uppercase tracking-widest text-ink/50">
                Project
              </div>
              <div className="font-display text-base mt-0.5">{project.name}</div>
              <div className="text-xs text-ink/60 mt-0.5">
                {project.location} · {project.area_m2.toLocaleString("nl-NL")} m²
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-md bg-cream py-1.5">
                  <div className="font-display text-base leading-none">
                    {project.apartments}
                  </div>
                  <div className="text-[10px] text-ink/60 mt-0.5">won.</div>
                </div>
                <div className="rounded-md bg-cream py-1.5">
                  <div className="font-display text-base leading-none">5</div>
                  <div className="text-[10px] text-ink/60 mt-0.5">types</div>
                </div>
                <div className="rounded-md bg-cream py-1.5">
                  <div className="font-display text-base leading-none">
                    {views.length}
                  </div>
                  <div className="text-[10px] text-ink/60 mt-0.5">views</div>
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2">
              <button
                onClick={openGenerate}
                className="w-full rounded-lg px-3 py-2 text-sm font-semibold text-white"
                style={{ background: style.accent }}
              >
                ✦ Genereer sfeerimpressies
              </button>
              <button
                onClick={openFloors}
                className="w-full rounded-lg px-3 py-2 text-sm font-semibold border"
                style={{
                  background: "transparent",
                  color: style.ink,
                  borderColor: style.accent,
                }}
              >
                ▥ Genereer plattegronden
              </button>
              <button
                onClick={openInteriors}
                className="w-full rounded-lg px-3 py-2 text-sm font-semibold border"
                style={{
                  background: "transparent",
                  color: style.ink,
                  borderColor: style.accent2,
                }}
              >
                🛋 Genereer interieurs
              </button>
            </div>
          </div>

          <div className="px-5 pt-5 pb-2">
            <div className="text-[10px] uppercase tracking-widest text-ink/50 mb-2">
              Output
            </div>
            <div className="grid grid-cols-2 gap-2">
              {modes.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={`text-left rounded-lg p-2.5 border transition ${
                    mode === m.id
                      ? "bg-ink text-cream border-ink"
                      : "bg-white border-black/10 hover:border-black/30"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base leading-none">{m.icon}</span>
                    <span className="text-sm font-semibold">{m.label}</span>
                  </div>
                  <div
                    className={`text-[10px] mt-1 ${
                      mode === m.id ? "text-cream/70" : "text-ink/60"
                    }`}
                  >
                    {m.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="px-5 pt-4 pb-2 flex-1 overflow-y-auto">
            <div className="text-[10px] uppercase tracking-widest text-ink/50 mb-2">
              Sfeer & doelgroep
            </div>
            <div className="space-y-2">
              {styles.map((s) => {
                const count = s.scenes.filter((_, i) =>
                  library.getImage(s.id, i)
                ).length;
                return (
                  <div key={s.id} className="relative">
                    <StyleSwatch
                      style={s}
                      active={s.id === styleId}
                      onClick={() => setStyleId(s.id)}
                    />
                    {count > 0 && (
                      <div
                        className="absolute top-1 right-1 rounded-full text-[10px] font-semibold px-1.5 py-0.5"
                        style={{ background: s.accent, color: "white" }}
                      >
                        {count}/{s.scenes.length}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-5 py-3 border-t border-black/10 text-[11px] text-ink/55">
            <span>
              API: <span className="font-semibold text-moss">serverside</span>
            </span>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 flex flex-col">
        <div className="h-14 px-4 flex items-center justify-between border-b border-black/10 bg-cream/80 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((s) => !s)}
              className="h-9 w-9 rounded-md grid place-items-center hover:bg-black/5"
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              ☰
            </button>
            <div className="text-sm">
              <span className="text-ink/60">{project.developer}</span>{" "}
              <span className="text-ink/30">/</span>{" "}
              <span className="font-semibold">{project.name}</span>{" "}
              <span className="text-ink/30">·</span>{" "}
              <span className="text-ink/60">
                {modes.find((m) => m.id === mode)?.label}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 text-xs text-ink/60">
              <span>Stijl:</span>
              <span className="font-semibold text-ink">{style.name}</span>
            </div>
            <span
              className="h-6 w-6 rounded-full border-2 border-white shadow"
              style={{ background: style.accent }}
            />
            <span
              className="h-6 w-6 rounded-full border-2 border-white shadow -ml-2"
              style={{ background: style.accent2 }}
            />
            <button
              onClick={openGenerate}
              className="ml-3 rounded-full px-3 py-1.5 text-xs font-semibold text-white"
              style={{ background: style.accent }}
            >
              ✦ Genereer
            </button>
            {mode === "brochure" && (
              <button
                onClick={() => window.print()}
                className="rounded-full px-3 py-1.5 text-xs font-semibold bg-ink text-cream hover:opacity-90"
              >
                Print / PDF
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0">
          {mode === "studio" && (
            <Studio
              style={style}
              selectedViewId={viewId}
              onSelectView={setViewId}
              selectedSceneIndex={sceneIndex}
              onSelectScene={setSceneIndex}
              library={library}
              onOpenGenerate={openGenerate}
              onOpenFloors={openFloors}
              onOpenInteriors={openInteriors}
            />
          )}
          {mode === "brochure" && (
            <div className="h-full overflow-y-auto">
              <Brochure
                style={style}
                library={library}
                onOpenGenerate={openGenerate}
                onOpenFloors={openFloors}
                onOpenInteriors={openInteriors}
              />
            </div>
          )}
          {mode === "website" && (
            <Website
              style={style}
              library={library}
              onOpenGenerate={openGenerate}
              onOpenFloors={openFloors}
              onOpenInteriors={openInteriors}
            />
          )}
          {mode === "presentation" && (
            <Presentation
              style={style}
              library={library}
              onOpenGenerate={openGenerate}
              onOpenFloors={openFloors}
              onOpenInteriors={openInteriors}
            />
          )}
        </div>
      </main>

      <GeneratePanel
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        style={style}
        library={library}
      />
      <GenerateFloorPanel
        open={floorOpen}
        onClose={() => setFloorOpen(false)}
        style={style}
        library={library}
      />
      <GenerateInteriorPanel
        open={interiorOpen}
        onClose={() => setInteriorOpen(false)}
        style={style}
        library={library}
      />
    </div>
  );
}
