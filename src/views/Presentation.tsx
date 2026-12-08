import { useEffect, useState } from "react";
import type { StylePreset } from "../data/styles";
import { project } from "../data/project";
import { GeneratedImage } from "../components/GeneratedImage";
import { IndicativeNote } from "../components/IndicativeNote";
import type { ImageLibrary } from "../hooks/useImageLibrary";

type Props = {
  style: StylePreset;
  library: ImageLibrary;
  onOpenGenerate: () => void;
  onOpenFloors: () => void;
  onOpenInteriors: () => void;
};

type Slide = {
  kind: "cover" | "image" | "stat" | "scenes" | "plans" | "close";
  sceneIndex?: number;
  title?: string;
  body?: string;
  eyebrow?: string;
};

export function Presentation({
  style,
  library,
  onOpenGenerate,
  onOpenFloors,
  onOpenInteriors,
}: Props) {
  const aerialIdx = style.scenes.findIndex((s) => s.kind === "aerial");
  const slides: Slide[] = [
    { kind: "cover", sceneIndex: 0, eyebrow: style.hero.eyebrow, title: project.name },
    {
      kind: "image",
      sceneIndex: aerialIdx,
      eyebrow: "01 · Het plan in 3D",
      title: "Zes alzijdige blokken rond een groen hart",
      body: "Een fotorealistische vogelvlucht van het complete plan, op basis van de stedenbouwkundige opzet uit Forma.",
    },
    {
      kind: "image",
      sceneIndex: 1,
      eyebrow: `02 · ${style.name}`,
      title: style.hero.title,
      body: style.hero.sub,
    },
    {
      kind: "image",
      sceneIndex: 2,
      eyebrow: "03 · Sfeer",
      title: style.scenes[2].text,
      body: `${style.vibe}. Voor ${style.audience.toLowerCase()}.`,
    },
    {
      kind: "image",
      sceneIndex: 3,
      eyebrow: "04 · Een dag in deze wijk",
      title: style.scenes[3].text,
      body: "Zo voelt het wonen hier elke dag.",
    },
    { kind: "stat", eyebrow: "05 · Programma", title: "102 appartementen" },
    {
      kind: "plans",
      eyebrow: "06 · Plattegronden",
      title: "Vijf woningtypes",
      body: `Indicatieve plattegronden, afgestemd op ${style.audience.toLowerCase()}.`,
    },
    {
      kind: "image",
      sceneIndex: 4,
      eyebrow: "07 · Buitenruimte",
      title: style.scenes[4].text,
      body: "Het landschap als verlengstuk van de woning.",
    },
    {
      kind: "scenes",
      eyebrow: `08 · Sfeer — ${style.name}`,
      title: "Zes scenes uit de wijk",
    },
    { kind: "close", eyebrow: project.developer, title: project.tagline },
  ];

  const [i, setI] = useState(0);
  const next = () => setI((x) => Math.min(x + 1, slides.length - 1));
  const prev = () => setI((x) => Math.max(x - 1, 0));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const slide = slides[i];

  return (
    <div className="h-full w-full relative" style={{ background: style.ink, color: "white" }}>
      <SlideView
        slide={slide}
        style={style}
        library={library}
        onOpenGenerate={onOpenGenerate}
        onOpenFloors={onOpenFloors}
        onOpenInteriors={onOpenInteriors}
      />

      <div className="absolute inset-x-0 bottom-6 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-full bg-black/40 backdrop-blur-md text-white text-sm">
          <button
            onClick={prev}
            className="h-8 w-8 rounded-full hover:bg-white/15 grid place-items-center"
            aria-label="Vorige"
          >
            ←
          </button>
          <div className="text-xs tabular-nums opacity-80">
            {String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </div>
          <button
            onClick={next}
            className="h-8 w-8 rounded-full hover:bg-white/15 grid place-items-center"
            aria-label="Volgende"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}

function SlideView({
  slide,
  style,
  library,
  onOpenGenerate,
  onOpenFloors,
  onOpenInteriors,
}: {
  slide: Slide;
  style: StylePreset;
  library: ImageLibrary;
  onOpenGenerate: () => void;
  onOpenFloors: () => void;
  onOpenInteriors: () => void;
}) {
  const img =
    slide.sceneIndex !== undefined ? library.getImage(style.id, slide.sceneIndex) : undefined;

  if (slide.kind === "cover") {
    return (
      <div className="absolute inset-0">
        <GeneratedImage
          image={img}
          style={style}
          sceneLabel={style.scenes[slide.sceneIndex ?? 0].text}
          rounded=""
          className="absolute inset-0"
          onClickGenerate={onOpenGenerate}
          vignette
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.0) 30%, rgba(0,0,0,0.7) 100%)",
          }}
        />
        <div className="absolute inset-0 p-16 flex flex-col justify-end">
          <div className="text-xs uppercase tracking-[0.3em] opacity-90">
            {slide.eyebrow}
          </div>
          <h1 className="font-display text-[8vw] leading-[0.9] tracking-tight mt-4">
            {slide.title}
          </h1>
          <div className="font-display italic text-2xl opacity-90 mt-4">
            {project.tagline}
          </div>
        </div>
      </div>
    );
  }

  if (slide.kind === "image") {
    return (
      <div className="absolute inset-0 grid grid-cols-12">
        <div className="col-span-8 relative">
          <GeneratedImage
            image={img}
            style={style}
            sceneLabel={style.scenes[slide.sceneIndex ?? 0].text}
            rounded=""
            className="absolute inset-0"
            onClickGenerate={onOpenGenerate}
          />
        </div>
        <div
          className="col-span-4 p-12 flex flex-col justify-center"
          style={{ background: style.surface, color: style.ink }}
        >
          <div
            className="text-xs uppercase tracking-[0.3em]"
            style={{ color: style.muted }}
          >
            {slide.eyebrow}
          </div>
          <h2 className="font-display text-4xl mt-3 leading-tight">{slide.title}</h2>
          {slide.body && (
            <p className="mt-4 text-lg" style={{ color: style.muted }}>
              {slide.body}
            </p>
          )}
        </div>
      </div>
    );
  }

  if (slide.kind === "stat") {
    return (
      <div
        className="absolute inset-0 p-16 flex flex-col"
        style={{ background: style.bg, color: style.ink }}
      >
        <div className="text-xs uppercase tracking-[0.3em]" style={{ color: style.muted }}>
          {slide.eyebrow}
        </div>
        <h2 className="font-display text-5xl mt-3">{slide.title}</h2>
        <div className="mt-10 grid grid-cols-5 gap-6 flex-1">
          {project.programme.map((p) => (
            <div
              key={p.code}
              className="rounded-3xl p-8 flex flex-col justify-between"
              style={{ background: style.surface }}
            >
              <div className="text-xs uppercase tracking-widest" style={{ color: style.muted }}>
                {p.code}
              </div>
              <div className="font-display text-7xl" style={{ color: style.accent }}>
                {p.units}
              </div>
              <div className="text-sm" style={{ color: style.muted }}>
                {p.size} m² GBO
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-2xl" style={{ color: style.muted }}>
          Totaal{" "}
          <span className="font-display" style={{ color: style.ink }}>
            102 appartementen
          </span>{" "}
          op {project.area_m2.toLocaleString("nl-NL")} m²
        </div>
      </div>
    );
  }

  if (slide.kind === "scenes") {
    return (
      <div
        className="absolute inset-0 p-12 flex flex-col"
        style={{ background: style.bg, color: style.ink }}
      >
        <div className="text-xs uppercase tracking-[0.3em]" style={{ color: style.muted }}>
          {slide.eyebrow}
        </div>
        <h2 className="font-display text-5xl mt-3">{slide.title}</h2>
        <div className="mt-6 grid grid-cols-3 grid-rows-2 gap-4 flex-1">
          {style.scenes
            .map((s, i) => ({ s, i }))
            .filter(({ s }) => s.kind === "photo")
            .map(({ s, i }) => {
              const sImg = library.getImage(style.id, i);
              return (
                <div key={i} className="relative rounded-2xl overflow-hidden">
                  <GeneratedImage
                    image={sImg}
                    style={style}
                    sceneLabel={s.text}
                    rounded=""
                    className="absolute inset-0"
                    onClickGenerate={onOpenGenerate}
                  />
                  {sImg && (
                    <div
                      className="absolute inset-x-0 bottom-0 p-4 text-base text-white"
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
              );
            })}
        </div>
      </div>
    );
  }

  if (slide.kind === "plans") {
    return (
      <div
        className="absolute inset-0 p-12 flex flex-col"
        style={{ background: style.bg, color: style.ink }}
      >
        <div
          className="text-xs uppercase tracking-[0.3em]"
          style={{ color: style.muted }}
        >
          {slide.eyebrow}
        </div>
        <div className="flex items-end justify-between">
          <h2 className="font-display text-5xl mt-3">{slide.title}</h2>
          <div className="flex gap-2">
            <button
              onClick={onOpenFloors}
              className="rounded-full px-4 py-2 text-xs font-semibold text-white"
              style={{ background: style.accent }}
            >
              ▥ Plattegronden
            </button>
            <button
              onClick={onOpenInteriors}
              className="rounded-full px-4 py-2 text-xs font-semibold text-white"
              style={{ background: style.accent2 }}
            >
              🛋 Interieurs
            </button>
          </div>
        </div>
        {slide.body && (
          <p className="mt-3 text-lg max-w-2xl" style={{ color: style.muted }}>
            {slide.body}
          </p>
        )}
        <div className="mt-6 grid grid-cols-5 gap-4 flex-1">
          {project.programme.map((p) => {
            const pl = library.getFloor(style.id, p.code);
            const it = library.getInterior(style.id, p.code);
            return (
              <div
                key={p.code}
                className="rounded-2xl overflow-hidden flex flex-col"
                style={{ background: style.surface }}
              >
                <div
                  className="aspect-[4/3] relative"
                  style={{ background: style.surface }}
                >
                  {it ? (
                    <>
                    <img
                      src={it.dataUrl}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <IndicativeNote />
                    </>
                  ) : (
                    <span
                      className="absolute inset-0 grid place-items-center text-3xl"
                      style={{ color: style.accent2 }}
                    >
                      🛋
                    </span>
                  )}
                </div>
                <div
                  className="relative flex-1 grid place-items-center border-t"
                  style={{ background: "white", borderColor: "rgba(0,0,0,0.08)" }}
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
                    <span className="text-4xl" style={{ color: style.accent }}>
                      ▥
                    </span>
                  )}
                </div>
                <div
                  className="px-4 py-3 flex items-center justify-between"
                  style={{ background: style.surface }}
                >
                  <div>
                    <div className="font-display text-xl">{p.code}</div>
                    <div className="text-[11px]" style={{ color: style.muted }}>
                      {p.size} m²
                    </div>
                  </div>
                  <div
                    className="font-display text-2xl"
                    style={{ color: style.accent }}
                  >
                    {p.units}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 p-16 flex flex-col justify-center items-start"
      style={{ background: style.ink, color: "white" }}
    >
      <div className="text-xs uppercase tracking-[0.3em] opacity-70">{slide.eyebrow}</div>
      <h2 className="font-display text-[6vw] leading-[1.0] tracking-tight mt-6 max-w-[80%]">
        {slide.title}
      </h2>
      <div className="mt-10 text-lg opacity-80">
        Stijl: <span className="font-semibold">{style.name}</span>
      </div>
    </div>
  );
}
