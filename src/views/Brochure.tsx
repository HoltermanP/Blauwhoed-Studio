import type { StylePreset } from "../data/styles";
import { project } from "../data/project";
import { GeneratedImage } from "../components/GeneratedImage";
import { IndicativeNote } from "../components/IndicativeNote";
import { textureCss } from "../lib/textures";
import type { ImageLibrary } from "../hooks/useImageLibrary";

type Props = {
  style: StylePreset;
  library: ImageLibrary;
  onOpenGenerate: () => void;
  onOpenFloors: () => void;
  onOpenInteriors: () => void;
};

const pageBase =
  "print-page relative w-[210mm] h-[297mm] mx-auto shadow-[0_30px_60px_-30px_rgba(0,0,0,0.4)] overflow-hidden";

export function Brochure({
  style,
  library,
  onOpenGenerate,
  onOpenFloors,
  onOpenInteriors,
}: Props) {
  const img = (i: number) => library.getImage(style.id, i);
  const plan = (code: string) => library.getFloor(style.id, code);
  const interior = (code: string) => library.getInterior(style.id, code);
  const aerialIdx = style.scenes.findIndex((s) => s.kind === "aerial");

  return (
    <div className="print-root py-10 px-6" style={{ background: "#2a2a2a" }}>
      <div className="print-stack space-y-10">
        {/* Cover — architectonische 3D vogelvlucht */}
        <div className={pageBase} style={{ background: style.bg, color: style.ink }}>
          <GeneratedImage
            image={img(aerialIdx)}
            style={style}
            sceneLabel={style.scenes[aerialIdx].text}
            rounded=""
            className="absolute inset-0"
            onClickGenerate={onOpenGenerate}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(0,0,0,0.0) 40%, rgba(0,0,0,0.55) 100%)",
            }}
          />
          <div className="absolute inset-0 p-12 flex flex-col">
            <div className="flex items-start justify-between text-white">
              <div className="font-semibold tracking-[0.3em] text-xs">
                {project.developer.toUpperCase()}
              </div>
              <div className="text-xs tracking-widest opacity-80">
                BROCHURE · 2026
              </div>
            </div>
            <div className="mt-auto text-white">
              <div className="text-xs tracking-[0.3em] uppercase opacity-90">
                {style.hero.eyebrow}
              </div>
              <h1 className="font-display text-6xl leading-[0.95] tracking-tight mt-3 max-w-[80%]">
                {project.name}
              </h1>
              <div className="font-display italic text-2xl mt-3 opacity-90">
                {project.tagline}
              </div>
            </div>
          </div>
        </div>

        {/* Spread 1: Visie */}
        <div className={pageBase} style={{ background: style.surface, color: style.ink }}>
          <div className="absolute inset-0 opacity-40" style={textureCss(style)} />
          <div className="relative h-full p-14 grid grid-cols-2 gap-10">
            <div className="flex flex-col">
              <div
                className="text-xs uppercase tracking-[0.3em]"
                style={{ color: style.muted }}
              >
                Onze visie
              </div>
              <h2 className="font-display text-4xl leading-tight mt-3">
                {style.hero.title}
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed" style={{ color: style.muted }}>
                {style.hero.sub}
              </p>
              <ul className="mt-6 space-y-3">
                {style.bullets.map((b) => (
                  <li key={b} className="flex gap-3 text-[15px]">
                    <span
                      className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ background: style.accent }}
                    />
                    {b}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8 grid grid-cols-3 gap-4">
                <Stat label="Appartementen" value="102" style={style} />
                <Stat
                  label="Hectare"
                  value={`${(project.area_m2 / 10000).toFixed(2)}`}
                  style={style}
                />
                <Stat label="Woningtypes" value="5" style={style} />
              </div>
            </div>
            <div>
              <GeneratedImage
                image={img(1) ?? img(0)}
                style={style}
                sceneLabel={style.scenes[1].text}
                aspect="3/4"
                className="h-full"
                onClickGenerate={onOpenGenerate}
              />
            </div>
          </div>
        </div>

        {/* Spread 2: Sfeer (full-bleed photo + caption) */}
        <div className={pageBase} style={{ background: style.bg, color: style.ink }}>
          <GeneratedImage
            image={img(2) ?? img(0)}
            style={style}
            sceneLabel={style.scenes[2].text}
            rounded=""
            className="absolute inset-0"
            onClickGenerate={onOpenGenerate}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.0) 50%)",
            }}
          />
          <div className="absolute inset-x-0 bottom-0 p-12 text-white">
            <div className="text-xs uppercase tracking-[0.3em] opacity-80">
              02 · Leven hier
            </div>
            <h3 className="font-display text-4xl mt-2 max-w-[70%] leading-tight">
              {style.scenes[2].text}
            </h3>
          </div>
        </div>

        {/* Spread 3: Programma */}
        <div className={pageBase} style={{ background: style.surface, color: style.ink }}>
          <div className="relative h-full p-12 grid grid-cols-12 gap-6">
            <div className="col-span-12">
              <div
                className="text-xs uppercase tracking-[0.3em]"
                style={{ color: style.muted }}
              >
                03 · Programma
              </div>
              <h3 className="font-display text-3xl mt-2">
                102 appartementen, vijf maten
              </h3>
            </div>
            <div className="col-span-7 rounded-2xl overflow-hidden">
              <GeneratedImage
                image={img(3) ?? img(0)}
                style={style}
                sceneLabel={style.scenes[3].text}
                rounded=""
                className="h-full"
                onClickGenerate={onOpenGenerate}
              />
            </div>
            <div className="col-span-5 space-y-3">
              {project.programme.map((p) => (
                <div
                  key={p.code}
                  className="rounded-xl p-4 flex items-center gap-4"
                  style={{ background: style.bg }}
                >
                  <div
                    className="font-display text-3xl tabular-nums w-12 text-center"
                    style={{ color: style.accent }}
                  >
                    {p.units}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">{p.code}</div>
                    <div className="text-xs" style={{ color: style.muted }}>
                      {p.size} m² GBO
                    </div>
                  </div>
                  <div
                    className="h-2 rounded-full flex-1 max-w-[100px] overflow-hidden"
                    style={{ background: style.surface }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(p.units / 32) * 100}%`,
                        background: style.accent,
                      }}
                    />
                  </div>
                </div>
              ))}
              <div
                className="rounded-xl p-4 mt-3 flex items-center justify-between"
                style={{ background: style.ink, color: "white" }}
              >
                <div className="text-sm font-semibold">Totaal programma</div>
                <div className="font-display text-2xl">102 woningen</div>
              </div>
            </div>
          </div>
        </div>

        {/* Spread 3b: Woningtypes — plattegrond + interieur paren */}
        <div className={pageBase} style={{ background: style.bg, color: style.ink }}>
          <div className="relative h-full p-12 flex flex-col">
            <div className="flex items-end justify-between">
              <div
                className="text-xs uppercase tracking-[0.3em]"
                style={{ color: style.muted }}
              >
                03b · Woningtypes
              </div>
              <div className="text-xs" style={{ color: style.muted }}>
                Plattegrond + interieur per type
              </div>
            </div>
            <h3 className="font-display text-3xl mt-2 max-w-[70%]">
              Vijf maten, ingericht voor {style.audience.toLowerCase()}
            </h3>

            <div className="mt-6 grid grid-cols-5 gap-3 flex-1">
              {project.programme.map((p) => {
                const pl = plan(p.code);
                const it = interior(p.code);
                return (
                  <div
                    key={p.code}
                    className="rounded-xl overflow-hidden flex flex-col"
                    style={{ background: style.surface }}
                  >
                    {/* Interior on top */}
                    <button
                      onClick={onOpenInteriors}
                      className="relative w-full aspect-[4/3] grid place-items-center"
                      style={{ background: style.surface }}
                    >
                      {it ? (
                        <>
                        <img
                          src={it.dataUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <IndicativeNote />
                        </>
                      ) : (
                        <span
                          className="text-[11px] uppercase tracking-widest font-semibold px-2 py-1 rounded-md border"
                          style={{
                            color: style.accent2,
                            borderColor: style.accent2,
                          }}
                        >
                          Interieur
                        </span>
                      )}
                    </button>
                    {/* Plan below */}
                    <button
                      onClick={onOpenFloors}
                      className="relative w-full aspect-square grid place-items-center border-t"
                      style={{
                        background: "white",
                        borderColor: "rgba(0,0,0,0.06)",
                      }}
                    >
                      {pl ? (
                        <>
                        <img
                          src={pl.dataUrl}
                          alt=""
                          className="max-h-full max-w-full object-contain"
                        />
                        <IndicativeNote />
                        </>
                      ) : (
                        <span
                          className="text-[11px] uppercase tracking-widest font-semibold px-2 py-1 rounded-md border"
                          style={{
                            color: style.accent,
                            borderColor: style.accent,
                          }}
                        >
                          Plattegrond
                        </span>
                      )}
                    </button>
                    <div
                      className="px-3 py-2 flex items-center justify-between border-t"
                      style={{ borderColor: "rgba(0,0,0,0.06)" }}
                    >
                      <div>
                        <div className="font-semibold text-sm">{p.code}</div>
                        <div className="text-[10px]" style={{ color: style.muted }}>
                          {p.size} m²
                        </div>
                      </div>
                      <div
                        className="font-display text-xl"
                        style={{ color: style.accent }}
                      >
                        {p.units}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className="mt-4 rounded-xl px-4 py-3 flex items-center justify-between text-sm"
              style={{ background: style.ink, color: "white" }}
            >
              <div className="opacity-90">
                Totaal{" "}
                <span className="font-display text-base">102 appartementen</span>{" "}
                over 5 typen, gemiddeld {(project.area_m2 / 102).toFixed(0)} m² bvo per
                woning op kavelniveau.
              </div>
              <div className="text-[11px] opacity-70">
                Plattegronden & interieurs zijn AI-gegenereerd — indicatief, niet maatvast.
              </div>
            </div>
          </div>
        </div>

        {/* Spread 4: Sfeerimpressies grid (3-up large + 3-up small) */}
        <div className={pageBase} style={{ background: style.surface, color: style.ink }}>
          <div className="relative h-full p-12 flex flex-col">
            <div className="flex items-end justify-between">
              <div
                className="text-xs uppercase tracking-[0.3em]"
                style={{ color: style.muted }}
              >
                04 · Sfeerimpressies — {style.name}
              </div>
              <div className="text-xs" style={{ color: style.muted }}>
                Gegenereerd met AI op basis van het ontwerp
              </div>
            </div>
            <h3 className="font-display text-3xl mt-2 max-w-[70%]">
              Hoe het hier elke dag voelt
            </h3>

            <div className="mt-6 grid grid-cols-3 grid-rows-2 gap-3 flex-1">
              {style.scenes
                .map((s, i) => ({ s, i }))
                .filter(({ s }) => s.kind === "photo")
                .map(({ s, i }) => (
                  <div key={i} className="relative rounded-xl overflow-hidden">
                    <GeneratedImage
                      image={img(i)}
                      style={style}
                      sceneLabel={s.text}
                      rounded=""
                      className="absolute inset-0"
                      onClickGenerate={onOpenGenerate}
                    />
                    {img(i) && (
                      <div
                        className="absolute inset-x-0 bottom-0 p-3 text-[12px] font-medium text-white"
                        style={{
                          background:
                            "linear-gradient(to top, rgba(0,0,0,0.7), transparent)",
                        }}
                      >
                        <span className="font-display italic opacity-80 mr-1">
                          {String(i + 1).padStart(2, "0")}.
                        </span>
                        {s.text}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Closing */}
        <div className={pageBase} style={{ background: style.ink, color: "white" }}>
          <div className="relative h-full p-14 flex flex-col">
            <div className="text-xs uppercase tracking-[0.3em] opacity-70">
              {project.developer} · ontwikkelt {project.name}
            </div>
            <h2 className="font-display text-5xl leading-tight mt-6 max-w-[80%]">
              Een wijk die je niet alleen ontwerpt — maar samen bewoonbaar maakt.
            </h2>
            <div className="mt-auto grid grid-cols-3 gap-8">
              <ContactBlock label="Projectteam" value="planontwikkeling@blauwhoed.nl" />
              <ContactBlock label="Locatie" value={project.location} />
              <ContactBlock label="Sfeer" value={style.name} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  style,
}: {
  label: string;
  value: string;
  style: StylePreset;
}) {
  return (
    <div>
      <div className="font-display text-3xl" style={{ color: style.accent }}>
        {value}
      </div>
      <div className="text-xs uppercase tracking-widest" style={{ color: style.muted }}>
        {label}
      </div>
    </div>
  );
}

function ContactBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.3em] opacity-70">{label}</div>
      <div className="text-base mt-1">{value}</div>
    </div>
  );
}
