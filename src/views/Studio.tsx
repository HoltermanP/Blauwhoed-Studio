import type { StylePreset } from "../data/styles";
import { views, project } from "../data/project";
import { SfeerImage } from "../components/SfeerImage";
import { GeneratedImage } from "../components/GeneratedImage";
import { IndicativeNote } from "../components/IndicativeNote";
import { textureCss } from "../lib/textures";
import type { ImageLibrary } from "../hooks/useImageLibrary";

type Props = {
  style: StylePreset;
  selectedViewId: string;
  onSelectView: (id: string) => void;
  selectedSceneIndex: number;
  onSelectScene: (i: number) => void;
  library: ImageLibrary;
  onOpenGenerate: () => void;
  onOpenFloors: () => void;
  onOpenInteriors: () => void;
};

export function Studio({
  style,
  selectedViewId,
  onSelectView,
  selectedSceneIndex,
  onSelectScene,
  library,
  onOpenGenerate,
  onOpenFloors,
  onOpenInteriors,
}: Props) {
  const selectedForma = views.find((v) => v.id === selectedViewId) ?? views[0];
  const selectedImage = library.getImage(style.id, selectedSceneIndex);
  const generatedCount = style.scenes.filter((_, i) =>
    library.getImage(style.id, i)
  ).length;

  return (
    <div className="h-full overflow-y-auto" style={{ background: style.bg, color: style.ink }}>
      <div className="max-w-[1400px] mx-auto px-8 py-10">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.2em]" style={{ color: style.muted }}>
            {style.hero.eyebrow} · {project.developer}
          </div>
          <h1
            className="font-display text-4xl md:text-5xl leading-[1.05] tracking-tight mt-3 max-w-3xl"
            style={{ color: style.ink }}
          >
            {style.hero.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base md:text-lg" style={{ color: style.muted }}>
            {style.hero.sub}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main canvas — generated sfeerimpressie */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div
                  className="text-[10px] uppercase tracking-[0.25em] font-semibold"
                  style={{ color: style.muted }}
                >
                  Sfeerimpressie · scene {String(selectedSceneIndex + 1).padStart(2, "0")}
                </div>
                <div className="font-display text-xl mt-0.5 flex items-center gap-2">
                  <span>{style.scenes[selectedSceneIndex].text}</span>
                  {style.scenes[selectedSceneIndex].kind === "aerial" && (
                    <span
                      className="rounded-sm px-1.5 py-0.5 text-[10px] uppercase tracking-widest font-bold text-white"
                      style={{ background: style.accent }}
                    >
                      3D
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={onOpenGenerate}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-white"
                style={{ background: style.accent }}
              >
                {selectedImage ? "Opnieuw genereren" : "Genereer beelden"}
              </button>
            </div>

            <div className="rounded-3xl overflow-hidden shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]">
              <GeneratedImage
                image={selectedImage}
                style={style}
                sceneLabel={style.scenes[selectedSceneIndex].text}
                aspect="16 / 10"
                rounded=""
                onClickGenerate={onOpenGenerate}
              />
            </div>

            {/* Scene picker */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <div
                  className="text-xs uppercase tracking-widest"
                  style={{ color: style.muted }}
                >
                  Scenes ({generatedCount}/{style.scenes.length} gegenereerd)
                </div>
                {generatedCount < style.scenes.length && (
                  <button
                    onClick={onOpenGenerate}
                    className="text-xs underline underline-offset-2"
                    style={{ color: style.accent }}
                  >
                    Genereer ontbrekende
                  </button>
                )}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {style.scenes.map((s, i) => {
                  const img = library.getImage(style.id, i);
                  const active = i === selectedSceneIndex;
                  return (
                    <button
                      key={i}
                      onClick={() => onSelectScene(i)}
                      className={`relative aspect-[16/10] rounded-md overflow-hidden ring-2 transition ${
                        active ? "ring-ink" : "ring-transparent hover:ring-black/30"
                      }`}
                      title={s.text}
                    >
                      <GeneratedImage
                        image={img}
                        style={style}
                        sceneLabel={s.text}
                        rounded=""
                        aspect="16/10"
                      />
                      <div
                        className="absolute top-1 left-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-sm"
                        style={{
                          background: "rgba(255,255,255,0.85)",
                          color: style.ink,
                        }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      {s.kind === "aerial" && (
                        <div
                          className="absolute top-1 right-1 text-[9px] font-bold px-1 py-0.5 rounded-sm uppercase tracking-widest text-white"
                          style={{ background: style.accent }}
                        >
                          3D
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Forma INPUT — visible in app, not in output */}
            <div className="mt-10">
              <div
                className="rounded-2xl border-2 border-dashed p-5"
                style={{ borderColor: "rgba(0,0,0,0.12)" }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div
                      className="text-[10px] uppercase tracking-[0.25em] font-semibold"
                      style={{ color: style.muted }}
                    >
                      Bron — Autodesk Forma · niet zichtbaar in output
                    </div>
                    <div className="font-display text-lg mt-0.5">
                      {selectedForma.label}
                    </div>
                    <div className="text-xs" style={{ color: style.muted }}>
                      {selectedForma.caption}
                    </div>
                  </div>
                  <span
                    className="text-[10px] uppercase tracking-widest px-2 py-1 rounded-full"
                    style={{
                      background: "rgba(0,0,0,0.06)",
                      color: style.muted,
                    }}
                  >
                    Input
                  </span>
                </div>
                <div className="rounded-xl overflow-hidden">
                  <SfeerImage
                    src={selectedForma.src}
                    style={style}
                    rounded=""
                    aspect="16/10"
                  />
                </div>
                <div className="mt-3 grid grid-cols-6 gap-2">
                  {views.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => onSelectView(v.id)}
                      className={`relative aspect-[16/10] rounded-md overflow-hidden ring-2 transition ${
                        v.id === selectedForma.id
                          ? "ring-ink"
                          : "ring-transparent hover:ring-black/30"
                      }`}
                      title={v.label}
                    >
                      <SfeerImage
                        src={v.src}
                        style={style}
                        rounded=""
                        aspect="16/10"
                        vignette={false}
                      />
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[11px]" style={{ color: style.muted }}>
                  De Forma-tekeningen dienen als referentie. Ze worden{" "}
                  <span className="font-semibold">niet</span> meegenomen in Brochure,
                  Website of Presentatie — daar verschijnen alleen de gegenereerde
                  fotorealistische sfeerimpressies.
                </p>
              </div>
            </div>
          </div>

          {/* Side panel */}
          <div className="lg:col-span-2 space-y-6">
            <div
              className="rounded-2xl p-6 relative overflow-hidden"
              style={{ background: style.surface }}
            >
              <div className="absolute inset-0 opacity-60" style={textureCss(style)} />
              <div className="relative">
                <div
                  className="text-xs uppercase tracking-widest"
                  style={{ color: style.muted }}
                >
                  Doelgroep
                </div>
                <div className="font-display text-2xl mt-1">{style.audience}</div>
                <div className="text-sm mt-1" style={{ color: style.muted }}>
                  Sfeer: {style.vibe}
                </div>

                <ul className="mt-5 space-y-2.5">
                  {style.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-sm">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ background: style.accent }}
                      />
                      <span style={{ color: style.ink }}>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div
              className="rounded-2xl p-6"
              style={{ background: style.surface, color: style.ink }}
            >
              <div
                className="text-xs uppercase tracking-widest"
                style={{ color: style.muted }}
              >
                Sfeerimpressies
              </div>
              <div className="font-display text-xl mt-1 mb-4">
                Zes scenes voor deze stijl
              </div>
              <div className="grid grid-cols-1 gap-2">
                {style.scenes.map((s, i) => {
                  const img = library.getImage(style.id, i);
                  return (
                    <button
                      key={i}
                      onClick={() => onSelectScene(i)}
                      className={`text-left flex gap-3 text-sm rounded-lg px-3 py-2 transition ${
                        i === selectedSceneIndex
                          ? "ring-2 ring-offset-1"
                          : "hover:opacity-90"
                      }`}
                      style={{
                        background: style.bg,
                        // @ts-expect-error css var for tailwind ring color
                        "--tw-ring-color": style.accent,
                      }}
                    >
                      <span
                        className="font-display font-semibold text-base"
                        style={{ color: style.accent }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1" style={{ color: style.ink }}>
                        {s.text}
                      </span>
                      {s.kind === "aerial" && (
                        <span
                          className="rounded-sm px-1.5 py-0.5 text-[9px] uppercase tracking-widest font-bold text-white self-center"
                          style={{ background: style.accent }}
                        >
                          3D
                        </span>
                      )}
                      <span
                        className="text-[10px] uppercase tracking-widest self-center"
                        style={{
                          color: img ? style.accent : style.muted,
                        }}
                      >
                        {img ? "✓" : "—"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="rounded-2xl p-6 border"
              style={{
                background: style.surface,
                borderColor: "rgba(0,0,0,0.06)",
              }}
            >
              <div className="flex items-center justify-between">
                <div
                  className="text-xs uppercase tracking-widest"
                  style={{ color: style.muted }}
                >
                  Woningtypes — plattegrond + interieur
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={onOpenFloors}
                    className="text-[11px] font-semibold underline underline-offset-2"
                    style={{ color: style.accent }}
                  >
                    ▥ Plattegronden
                  </button>
                  <button
                    onClick={onOpenInteriors}
                    className="text-[11px] font-semibold underline underline-offset-2"
                    style={{ color: style.accent2 }}
                  >
                    🛋 Interieurs
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2 mt-3">
                {project.programme.map((p) => {
                  const plan = library.getFloor(style.id, p.code);
                  const interior = library.getInterior(style.id, p.code);
                  return (
                    <div
                      key={p.code}
                      className="rounded-lg p-2 text-center"
                      style={{ background: style.bg }}
                    >
                      <button
                        onClick={onOpenInteriors}
                        className="block w-full aspect-[4/3] rounded-md overflow-hidden mb-1 relative hover:opacity-95 transition"
                        style={{ background: style.surface }}
                        title={`Interieur ${p.code}`}
                      >
                        {interior ? (
                          <>
                          <img
                            src={interior.dataUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                          <IndicativeNote />
                          </>
                        ) : (
                          <span
                            className="absolute inset-0 grid place-items-center text-[16px] opacity-50"
                            style={{ color: style.accent2 }}
                          >
                            🛋
                          </span>
                        )}
                      </button>
                      <button
                        onClick={onOpenFloors}
                        className="block w-full aspect-square rounded-md overflow-hidden mb-1 relative hover:opacity-95 transition"
                        style={{ background: style.surface }}
                        title={`Plattegrond ${p.code}`}
                      >
                        {plan ? (
                          <>
                          <img
                            src={plan.dataUrl}
                            alt=""
                            className="h-full w-full object-contain"
                          />
                          <IndicativeNote />
                          </>
                        ) : (
                          <span
                            className="absolute inset-0 grid place-items-center text-[18px] opacity-50"
                            style={{ color: style.accent }}
                          >
                            ▥
                          </span>
                        )}
                      </button>
                      <div
                        className="text-[10px] font-medium"
                        style={{ color: style.muted }}
                      >
                        {p.code}
                      </div>
                      <div className="font-display text-base leading-none mt-0.5">
                        {p.units}
                      </div>
                      <div className="text-[10px]" style={{ color: style.muted }}>
                        {p.size} m²
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 text-sm" style={{ color: style.muted }}>
                Totaal:{" "}
                <span className="font-semibold" style={{ color: style.ink }}>
                  102 appartementen
                </span>{" "}
                op {project.area_m2.toLocaleString("nl-NL")} m²
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
