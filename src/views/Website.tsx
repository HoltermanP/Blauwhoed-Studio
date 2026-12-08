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

export function Website({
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
    <div className="h-full overflow-y-auto" style={{ background: style.bg, color: style.ink }}>
      {/* Browser chrome */}
      <div className="sticky top-0 z-20 backdrop-blur-md bg-white/70 border-b border-black/5">
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className="h-8 w-8 rounded-md flex items-center justify-center text-white font-bold"
              style={{ background: style.accent }}
            >
              B
            </span>
            <span className="font-display text-lg leading-none">
              {project.name}
              <span className="ml-2 text-xs font-sans opacity-60">
                door {project.developer}
              </span>
            </span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm" style={{ color: style.muted }}>
            <a className="hover:text-ink">Project</a>
            <a className="hover:text-ink">Woningen</a>
            <a className="hover:text-ink">Locatie</a>
            <a className="hover:text-ink">Sfeer</a>
            <a className="hover:text-ink">Contact</a>
          </nav>
          <button
            className="rounded-full px-4 py-1.5 text-sm font-semibold text-white"
            style={{ background: style.ink }}
          >
            Schrijf je in
          </button>
        </div>
      </div>

      {/* Hero */}
      <section className="relative">
        <div className="relative h-[78vh] min-h-[560px] max-h-[760px]">
          <GeneratedImage
            image={img(0)}
            style={style}
            sceneLabel={style.scenes[0].text}
            rounded=""
            className="absolute inset-0"
            onClickGenerate={onOpenGenerate}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.55) 100%)",
            }}
          />
          <div className="absolute inset-0 flex items-end">
            <div className="max-w-[1200px] mx-auto px-6 pb-14 text-white w-full">
              <div className="text-xs uppercase tracking-[0.3em] opacity-90">
                {style.hero.eyebrow}
              </div>
              <h1 className="font-display text-5xl md:text-7xl leading-[0.95] tracking-tight mt-4 max-w-3xl">
                {style.hero.title}
              </h1>
              <p className="mt-5 max-w-xl text-lg opacity-95">{style.hero.sub}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  className="rounded-full px-5 py-3 text-sm font-semibold"
                  style={{ background: style.accent, color: "white" }}
                >
                  Bekijk de woningen →
                </button>
                <button className="rounded-full px-5 py-3 text-sm font-semibold bg-white/90 text-ink">
                  Plan een rondleiding
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key facts strip */}
      <section className="py-12" style={{ background: style.surface }}>
        <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          <Fact label="Appartementen" value="102" style={style} />
          <Fact
            label="Oppervlak"
            value={`${(project.area_m2 / 10000).toFixed(2)} ha`}
            style={style}
          />
          <Fact label="Woningtypes" value="5" style={style} />
          <Fact label="Vanaf" value="30 m²" style={style} />
        </div>
      </section>

      {/* Visie */}
      <section className="py-20">
        <div className="max-w-[1200px] mx-auto px-6 grid md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <div
              className="text-xs uppercase tracking-[0.3em]"
              style={{ color: style.muted }}
            >
              De visie
            </div>
            <h2 className="font-display text-4xl mt-3 leading-tight">
              Wat deze wijk uniek maakt
            </h2>
            <p className="mt-4 text-lg" style={{ color: style.muted }}>
              Geen achterkanten, geen autovlakte. {style.name} betekent:{" "}
              {style.vibe.toLowerCase()}. Een plek waar {style.audience.toLowerCase()}{" "}
              graag thuiskomen.
            </p>
          </div>
          <div className="md:col-span-7 grid grid-cols-2 gap-4">
            {style.bullets.map((b, i) => (
              <div
                key={b}
                className="rounded-2xl p-5 relative overflow-hidden"
                style={{ background: style.surface }}
              >
                <div className="absolute inset-0 opacity-40" style={textureCss(style)} />
                <div className="relative">
                  <div className="font-display text-3xl" style={{ color: style.accent }}>
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="text-base mt-3">{b}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Het plan in vogelvlucht — architectonische 3D-weergave */}
      <section className="py-16" style={{ background: style.bg }}>
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex items-end justify-between">
            <div>
              <div
                className="text-xs uppercase tracking-[0.3em]"
                style={{ color: style.muted }}
              >
                Het plan in vogelvlucht
              </div>
              <h2 className="font-display text-4xl mt-3 leading-tight">
                Zes alzijdige blokken rond een groen hart
              </h2>
            </div>
            <span
              className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white"
              style={{ background: style.accent }}
            >
              3D-weergave
            </span>
          </div>
          <div className="mt-6 rounded-3xl overflow-hidden shadow-lg">
            <GeneratedImage
              image={img(aerialIdx)}
              style={style}
              sceneLabel={style.scenes[aerialIdx].text}
              rounded=""
              aspect="16/10"
              onClickGenerate={onOpenGenerate}
            />
          </div>
          <p
            className="mt-4 text-sm max-w-2xl"
            style={{ color: style.muted }}
          >
            Een fotorealistische 3D-render van het complete plan op basis van de
            stedenbouwkundige opzet uit Autodesk Forma.
          </p>
        </div>
      </section>

      {/* Sfeer (full-bleed photo) */}
      <section className="relative">
        <div className="relative h-[70vh] min-h-[480px]">
          <GeneratedImage
            image={img(1) ?? img(0)}
            style={style}
            sceneLabel={style.scenes[1].text}
            rounded=""
            className="absolute inset-0"
            onClickGenerate={onOpenGenerate}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.55), transparent 50%)",
            }}
          />
          <div className="absolute inset-x-0 bottom-0">
            <div className="max-w-[1200px] mx-auto px-6 pb-10 text-white">
              <div className="text-xs uppercase tracking-[0.3em] opacity-80">
                Het dagelijks leven
              </div>
              <h3 className="font-display text-4xl mt-2 max-w-2xl leading-tight">
                {style.scenes[1].text}
              </h3>
            </div>
          </div>
        </div>
      </section>

      {/* Sfeer gallery */}
      <section className="py-20">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="text-xs uppercase tracking-[0.3em]" style={{ color: style.muted }}>
            Sfeer
          </div>
          <h2 className="font-display text-4xl mt-3">Zo voelt {style.name}</h2>
          <div className="mt-8 grid md:grid-cols-3 gap-4">
            {style.scenes
              .map((s, i) => ({ s, i }))
              .filter(({ s }) => s.kind === "photo")
              .map(({ s, i }) => (
                <figure key={i} className="rounded-2xl overflow-hidden">
                  <GeneratedImage
                    image={img(i)}
                    style={style}
                    sceneLabel={s.text}
                    rounded=""
                    aspect="4/5"
                    onClickGenerate={onOpenGenerate}
                  />
                  <figcaption
                    className="p-4 text-sm"
                    style={{ background: style.surface, color: style.ink }}
                  >
                    <span
                      className="font-display italic mr-2"
                      style={{ color: style.muted }}
                    >
                      {String(i + 1).padStart(2, "0")}.
                    </span>
                    {s.text}
                  </figcaption>
                </figure>
              ))}
          </div>
        </div>
      </section>

      {/* Programma + plattegronden */}
      <section className="py-16" style={{ background: style.ink, color: "white" }}>
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] opacity-70">
                Programma & plattegronden
              </div>
              <h2 className="font-display text-4xl mt-3 leading-tight">
                Vijf maten, één wijk
              </h2>
              <p className="mt-3 opacity-80 max-w-md">
                Van compacte studio's tot ruime gezinsappartementen — afgestemd op{" "}
                {style.audience.toLowerCase()}.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onOpenFloors}
                className="rounded-full px-4 py-2 text-xs font-semibold"
                style={{
                  background: style.accent,
                  color: "white",
                }}
              >
                ▥ Plattegronden
              </button>
              <button
                onClick={onOpenInteriors}
                className="rounded-full px-4 py-2 text-xs font-semibold"
                style={{
                  background: style.accent2,
                  color: "white",
                }}
              >
                🛋 Interieurs
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-5 gap-3">
            {project.programme.map((p) => {
              const pl = plan(p.code);
              const it = interior(p.code);
              return (
                <div
                  key={p.code}
                  className="rounded-2xl overflow-hidden flex flex-col"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                >
                  {/* Interior on top */}
                  <button
                    onClick={onOpenInteriors}
                    className="block w-full aspect-[4/3] relative hover:opacity-95 transition"
                    style={{ background: "rgba(255,255,255,0.04)" }}
                    title={`Interieur ${p.code}`}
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
                        className="absolute inset-0 grid place-items-center text-2xl"
                        style={{ color: style.accent2 }}
                      >
                        🛋
                      </span>
                    )}
                  </button>
                  {/* Plan below */}
                  <button
                    onClick={onOpenFloors}
                    className="block w-full aspect-square relative hover:opacity-95 transition"
                    style={{ background: "white" }}
                    title={`Plattegrond ${p.code}`}
                  >
                    {pl ? (
                      <>
                      <img
                        src={pl.dataUrl}
                        alt=""
                        className="absolute inset-0 h-full w-full object-contain"
                      />
                      <IndicativeNote />
                      </>
                    ) : (
                      <span
                        className="absolute inset-0 grid place-items-center text-3xl"
                        style={{ color: style.accent }}
                      >
                        ▥
                      </span>
                    )}
                  </button>
                  <div className="px-3 py-3">
                    <div className="font-display text-xl">{p.code}</div>
                    <div className="text-xs opacity-70 mt-0.5">
                      {p.size} m² · {p.units} woningen
                    </div>
                    <div className="mt-2 h-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(p.units / 32) * 100}%`,
                          background: style.accent,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="mt-6 rounded-xl px-4 py-3 flex items-center justify-between text-sm"
            style={{ background: "rgba(255,255,255,0.06)" }}
          >
            <div className="opacity-80">
              Totaal{" "}
              <span className="font-display text-lg">102 appartementen</span> op{" "}
              {(project.area_m2 / 10000).toFixed(2)} ha. Plattegronden zijn AI-gegenereerd
              op basis van het programma — indicatief, niet maatvast.
            </div>
            <div className="text-xs opacity-70 hidden md:block">
              Klik op een type voor een plattegrond
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div
          className="max-w-[1200px] mx-auto px-6 rounded-3xl p-12 relative overflow-hidden"
          style={{ background: style.surface }}
        >
          <div className="absolute inset-0 opacity-60" style={textureCss(style)} />
          <div className="relative grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7">
              <h3 className="font-display text-3xl">Houd me op de hoogte</h3>
              <p className="mt-2" style={{ color: style.muted }}>
                We versturen één keer per maand een korte update over het ontwerp, de
                planning en de verkoop.
              </p>
            </div>
            <div className="md:col-span-5 flex gap-2">
              <input
                placeholder="je@e-mail.nl"
                className="flex-1 rounded-full px-4 py-3 text-sm bg-white border border-black/10 focus:outline-none"
              />
              <button
                className="rounded-full px-5 py-3 text-sm font-semibold text-white"
                style={{ background: style.accent }}
              >
                Inschrijven
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer
        className="py-10 border-t border-black/10 text-sm"
        style={{ color: style.muted }}
      >
        <div className="max-w-[1200px] mx-auto px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            © {new Date().getFullYear()} {project.developer} · {project.name}
          </div>
          <div>Stijl: {style.name}</div>
        </div>
      </footer>
    </div>
  );
}

function Fact({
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
      <div className="font-display text-4xl" style={{ color: style.accent }}>
        {value}
      </div>
      <div className="text-xs uppercase tracking-widest" style={{ color: style.muted }}>
        {label}
      </div>
    </div>
  );
}
