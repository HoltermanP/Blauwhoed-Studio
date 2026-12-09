"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Brief, DrawingMeta } from "@/db/schema";
import {
  DRAWING_KINDS,
  PHASES,
  VIEWS,
  phaseById,
  viewById,
  type PhaseId,
  type ViewId,
} from "@/data/phases";
import { api, libraryImageUrl, type LibraryItem } from "@/lib/client/api";
import { prepareDrawing, readDocumentText } from "@/lib/client/documents";
import { BriefEditor } from "./BriefEditor";
import { Notice, StudioNav, buttonClass, ghostButtonClass, inputClass } from "./StudioNav";

type Project = { id: string; name: string; location: string; sourceText: string; brief: Brief | null };
type Drawing = { id: string; name: string; kind: string; source: string; meta: DrawingMeta };
type Design = {
  id: string;
  phase: PhaseId;
  view: ViewId;
  conceptId: string | null;
  architectureId: string | null;
  materialIds: string[];
  drawingId: string | null;
  parentId: string | null;
  notes: string;
  createdAt: string;
};
type Choices = {
  view: ViewId;
  conceptId: string;
  architectureId: string;
  materialIds: string[];
  drawingId: string;
  parentId: string;
  notes: string;
  variants: number;
};

const MAX_MATERIALS = 8;
const emptyChoices: Choices = {
  view: "vogelvlucht",
  conceptId: "",
  architectureId: "",
  materialIds: [],
  drawingId: "",
  parentId: "",
  notes: "",
  variants: 1,
};

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [phase, setPhase] = useState<PhaseId>("concept");
  const [choices, setChoices] = useState<Choices>(emptyChoices);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [busy, setBusy] = useState("");
  const [materialFilter, setMaterialFilter] = useState("");

  const load = useCallback(async () => {
    const out = await api<{ project: Project; files: Drawing[]; designs: Design[] }>(
      `/api/projects/${projectId}`
    );
    setProject(out.project);
    setDrawings(out.files);
    setDesigns(out.designs);
  }, [projectId]);

  useEffect(() => {
    load().catch((e: Error) => setError(e.message));
    api<LibraryItem[]>("/api/library").then(setLibrary, () => {});
    const key = `melding:${projectId}`;
    const stored = sessionStorage.getItem(key);
    if (stored) {
      setWarning(stored);
      sessionStorage.removeItem(key);
    }
  }, [load, projectId]);

  const byId = useMemo(() => new Map(library.map((i) => [i.id, i])), [library]);
  const of = (kind: string) => library.filter((i) => i.kind === kind);
  const set = (patch: Partial<Choices>) => setChoices((c) => ({ ...c, ...patch }));

  async function act(label: string, fn: () => Promise<void>) {
    setError("");
    setBusy(label);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  const uploadDrawings = (files: FileList | null) =>
    act("Tekeningen omzetten en opslaan…", async () => {
      for (const file of Array.from(files ?? [])) {
        for (const sheet of await prepareDrawing(file)) {
          const form = new FormData();
          form.append("file", sheet.blob, "tekening");
          form.append("name", sheet.name);
          form.append("kind", "overig");
          form.append("source", sheet.source);
          form.append("meta", JSON.stringify(sheet.meta));
          const row = await api<Drawing>(`/api/projects/${projectId}/files`, { method: "POST", body: form });
          setDrawings((d) => [...d, row]);
        }
      }
    });

  const setDrawingKind = (d: Drawing, kind: string) =>
    act("", async () => {
      await api(`/api/projects/${projectId}/files?fileId=${d.id}&kind=${kind}`, { method: "PATCH" });
      setDrawings((all) => all.map((x) => (x.id === d.id ? { ...x, kind } : x)));
    });

  const removeDrawing = (d: Drawing) => {
    if (!confirm(`Tekening "${d.name}" uit het project halen?`)) return;
    act("", async () => {
      await api(`/api/projects/${projectId}/files?fileId=${d.id}`, { method: "DELETE" });
      setDrawings((all) => all.filter((x) => x.id !== d.id));
      setChoices((c) => (c.drawingId === d.id ? { ...c, drawingId: "" } : c));
    });
  };

  const replaceDocument = (file: File | undefined) => {
    if (!file) return;
    act("Omschrijving uitlezen…", async () => {
      const sourceText = await readDocumentText(file);
      const out = await api<{ brief?: Brief; warning?: string }>(`/api/projects/${projectId}/brief`, {
        method: "POST",
        json: { sourceText },
      });
      setWarning(out.warning ?? "");
      await load();
    });
  };

  async function generate() {
    setError("");
    const body = {
      projectId,
      phase,
      view: choices.view,
      conceptId: choices.conceptId || null,
      architectureId: choices.architectureId || null,
      materialIds: choices.materialIds,
      drawingId: choices.drawingId || null,
      parentId: choices.parentId || null,
      notes: choices.notes,
    };
    setPending((n) => n + choices.variants);
    await Promise.all(
      Array.from({ length: choices.variants }, async () => {
        try {
          const row = await api<Design>("/api/designs", { method: "POST", json: body });
          setDesigns((d) => [row, ...d]);
        } catch (e) {
          setError((e as Error).message);
        } finally {
          setPending((n) => n - 1);
        }
      })
    );
  }

  /** Neemt een ontwerp als vertrekpunt voor de volgende fase. */
  function develop(d: Design, next: PhaseId) {
    setPhase(next);
    setChoices({
      view: d.view,
      conceptId: d.conceptId ?? "",
      architectureId: d.architectureId ?? "",
      materialIds: d.materialIds,
      drawingId: d.drawingId ?? "",
      parentId: d.id,
      notes: d.notes,
      variants: 1,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const removeDesign = (d: Design) => {
    if (!confirm("Dit ontwerp uit het overzicht halen?")) return;
    act("", async () => {
      await api(`/api/designs/${d.id}`, { method: "DELETE" });
      setDesigns((all) => all.filter((x) => x.id !== d.id));
      setChoices((c) => (c.parentId === d.id ? { ...c, parentId: "" } : c));
    });
  };

  if (!project) {
    return (
      <div className="min-h-screen bg-cream text-ink">
        <StudioNav />
        <main className="mx-auto max-w-7xl px-6 py-8">
          {error ? <Notice kind="error">{error}</Notice> : <p className="text-sm text-ink/50">Laden…</p>}
        </main>
      </div>
    );
  }

  const info = phaseById[phase];
  const shown = designs.filter((d) => d.phase === phase);
  const nextPhase: PhaseId | null = phase === "concept" ? "vo" : phase === "vo" ? "do" : null;
  const parent = designs.find((d) => d.id === choices.parentId);
  const filter = materialFilter.trim().toLowerCase();
  const materials = of("materiaal").filter(
    (m) =>
      choices.materialIds.includes(m.id) ||
      !filter ||
      `${m.name} ${m.category} ${m.supplier ?? ""}`.toLowerCase().includes(filter)
  );
  const categories = [...new Set(materials.map((m) => m.category || "Overig"))];
  const needsDrawing = phase !== "concept" && !choices.drawingId;

  return (
    <div className="min-h-screen bg-cream text-ink">
      <StudioNav />
      <main className="mx-auto max-w-7xl px-6 py-8 grid gap-8 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-6">
          <div>
            <h1 className="font-display text-3xl leading-tight">{project.name}</h1>
            {project.location && <p className="text-sm text-ink/60">{project.location}</p>}
          </div>

          <section className="rounded-xl bg-white border border-black/10 p-4">
            <h2 className="font-display text-lg">Projectomschrijving</h2>
            <BriefEditor
              key={JSON.stringify(project.brief)}
              project={project}
              onSaved={() => load()}
              onError={setError}
            />
            <label className="block text-xs text-ink/60 mt-3">
              Nieuw document inlezen (vervangt de gegevens hierboven)
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md,.json"
                className="mt-1 block w-full text-xs"
                onChange={(e) => {
                  replaceDocument(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          </section>

          <section className="rounded-xl bg-white border border-black/10 p-4">
            <h2 className="font-display text-lg">Schetsen en tekeningen</h2>
            <p className="text-xs text-ink/60 mt-1">
              PDF, DXF, PNG of JPG. Elk blad van een PDF wordt een eigen tekening. DWG eerst in AutoCAD
              exporteren naar DXF of PDF.
            </p>
            <input
              type="file"
              multiple
              accept=".pdf,.dxf,image/png,image/jpeg,image/webp"
              className="mt-2 block w-full text-xs"
              onChange={(e) => {
                uploadDrawings(e.target.files);
                e.target.value = "";
              }}
            />
            <ul className="mt-3 space-y-2">
              {drawings.map((d) => (
                <li key={d.id} className="flex gap-3 items-start">
                  <a href={`/api/files/${d.id}`} target="_blank" rel="noreferrer" className="shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/files/${d.id}`}
                      alt=""
                      className="h-14 w-20 object-contain bg-white border border-black/10 rounded"
                    />
                  </a>
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="truncate font-medium" title={d.name}>
                      {d.name}
                    </div>
                    <div className="text-ink/50">
                      {d.source.toUpperCase()}
                      {d.meta.widthM && d.meta.heightM
                        ? ` · ${d.meta.widthM.toFixed(1)} × ${d.meta.heightM.toFixed(1)} m`
                        : ""}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <select
                        className="rounded border border-black/15 bg-white px-1 py-0.5"
                        value={d.kind}
                        onChange={(e) => setDrawingKind(d, e.target.value)}
                      >
                        {DRAWING_KINDS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                      <button className="underline text-red-700" onClick={() => removeDrawing(d)}>
                        Verwijderen
                      </button>
                    </div>
                  </div>
                </li>
              ))}
              {drawings.length === 0 && <li className="text-xs text-ink/50">Nog geen tekeningen.</li>}
            </ul>
          </section>
        </aside>

        <section className="min-w-0">
          <div className="flex flex-wrap gap-2">
            {PHASES.map((p, i) => (
              <button
                key={p.id}
                onClick={() => {
                  setPhase(p.id);
                  set({ parentId: "" });
                }}
                className={`px-4 py-2 rounded-md text-sm ${
                  phase === p.id ? "bg-ink text-white" : "bg-white border border-black/10"
                }`}
              >
                {i + 1}. {p.label} ({designs.filter((d) => d.phase === p.id).length})
              </button>
            ))}
          </div>
          <p className="text-sm text-ink/60 mt-2">{info.description}</p>

          <div className="mt-3 space-y-2">
            {busy && <Notice kind="warn">{busy}</Notice>}
            {warning && <Notice kind="warn">{warning}</Notice>}
            {error && <Notice kind="error">{error}</Notice>}
          </div>

          <div className="mt-4 rounded-xl bg-white border border-black/10 p-5 grid gap-4 md:grid-cols-2">
            {parent && (
              <div className="md:col-span-2 flex items-center gap-3 rounded-md bg-cream p-2 text-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/designs/${parent.id}`} alt="" className="h-14 w-20 object-cover rounded" />
                <span>
                  Bouwt voort op het gekozen ontwerp uit {phaseById[parent.phase].label.toLowerCase()}.
                </span>
                <button className="ml-auto underline" onClick={() => set({ parentId: "" })}>
                  Loskoppelen
                </button>
              </div>
            )}

            <label className="block text-sm">
              <span className="text-ink/70">Beeldtype</span>
              <select
                className={`${inputClass} mt-1`}
                value={choices.view}
                onChange={(e) => set({ view: e.target.value as ViewId })}
              >
                {VIEWS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              <span className="text-ink/70">Schets of tekening als basis</span>
              <select
                className={`${inputClass} mt-1`}
                value={choices.drawingId}
                onChange={(e) => set({ drawingId: e.target.value })}
              >
                <option value="">Geen</option>
                {drawings.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.kind})
                  </option>
                ))}
              </select>
            </label>

            <LibrarySelect
              label="Concept"
              items={of("concept")}
              value={choices.conceptId}
              onChange={(conceptId) => set({ conceptId })}
            />
            <LibrarySelect
              label="Architectuur"
              items={of("architectuur")}
              value={choices.architectureId}
              onChange={(architectureId) => set({ architectureId })}
            />

            <div className="md:col-span-2 text-sm">
              <div className="flex items-center gap-3">
                <span className="text-ink/70">
                  Materialen ({choices.materialIds.length}/{MAX_MATERIALS})
                </span>
                <input
                  className="rounded-md border border-black/15 px-2 py-1 text-xs ml-auto"
                  placeholder="Zoeken"
                  value={materialFilter}
                  onChange={(e) => setMaterialFilter(e.target.value)}
                />
              </div>
              {library.length === 0 && (
                <p className="text-xs text-ink/50 mt-1">
                  De bibliotheek is leeg. Laad de startset onder Bibliotheek.
                </p>
              )}
              <div className="mt-2 max-h-[28rem] overflow-y-auto space-y-3 pr-1">
                {categories.map((cat) => (
                  <div key={cat}>
                    <div className="text-[10px] uppercase tracking-widest text-ink/50">{cat}</div>
                    <div className="mt-1 grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2">
                      {materials
                        .filter((m) => (m.category || "Overig") === cat)
                        .map((m) => {
                          const on = choices.materialIds.includes(m.id);
                          const src = libraryImageUrl(m);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              title={m.description}
                              aria-pressed={on}
                              disabled={!on && choices.materialIds.length >= MAX_MATERIALS}
                              onClick={() =>
                                set({
                                  materialIds: on
                                    ? choices.materialIds.filter((x) => x !== m.id)
                                    : [...choices.materialIds, m.id],
                                })
                              }
                              className={`relative text-left rounded-lg overflow-hidden border-2 bg-white disabled:opacity-40 ${
                                on ? "border-moss ring-2 ring-moss/30" : "border-black/10 hover:border-black/30"
                              }`}
                            >
                              {src ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={src} alt="" loading="lazy" className="w-full aspect-square object-cover" />
                              ) : (
                                <div className="w-full aspect-square bg-sand/60 grid place-items-center text-[10px] text-ink/40">
                                  Geen beeld
                                </div>
                              )}
                              {on && (
                                <span className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-moss text-white text-xs grid place-items-center">
                                  ✓
                                </span>
                              )}
                              <span className="block px-1.5 py-1 text-[11px] leading-tight">
                                {m.name}
                                {m.supplier && <span className="block text-ink/50">{m.supplier}</span>}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <label className="block text-sm md:col-span-2">
              <span className="text-ink/70">Aanvullende wensen</span>
              <textarea
                className={`${inputClass} mt-1`}
                rows={2}
                placeholder="Bijvoorbeeld: meer groen in de hof, entrees aan de straatzijde"
                value={choices.notes}
                onChange={(e) => set({ notes: e.target.value })}
              />
            </label>

            <div className="md:col-span-2 flex flex-wrap items-center gap-3">
              <label className="text-sm flex items-center gap-2">
                <span className="text-ink/70">Varianten</span>
                <select
                  className="rounded-md border border-black/15 bg-white px-2 py-1.5 text-sm"
                  value={choices.variants}
                  onChange={(e) => set({ variants: Number(e.target.value) })}
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <button className={buttonClass} onClick={generate} disabled={pending > 0}>
                {pending > 0 ? `Bezig met ${pending} ${pending === 1 ? "beeld" : "beelden"}…` : "Genereren"}
              </button>
              <span className="text-xs text-ink/50">Ongeveer één tot twee minuten per beeld.</span>
            </div>
            {needsDrawing && (
              <div className="md:col-span-2">
                <Notice kind="warn">
                  In deze fase hoort een tekening als basis. Zonder tekening bepaalt het model de
                  geometrie zelf.
                </Notice>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: pending }, (_, i) => (
              <div
                key={`p${i}`}
                className="aspect-[3/2] rounded-xl bg-white border border-dashed border-black/20 grid place-items-center text-sm text-ink/50 animate-pulse"
              >
                Beeld wordt gemaakt…
              </div>
            ))}
            {shown.map((d) => (
              <article key={d.id} className="rounded-xl bg-white border border-black/10 overflow-hidden">
                <a href={`/api/designs/${d.id}`} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/designs/${d.id}`}
                    alt={viewById[d.view]?.label ?? ""}
                    loading="lazy"
                    className="w-full aspect-[3/2] object-cover bg-sand"
                  />
                </a>
                <div className="p-3 text-xs">
                  <div className="font-medium text-sm">{viewById[d.view]?.label}</div>
                  <div className="text-ink/60 mt-0.5">
                    {[
                      byId.get(d.conceptId ?? "")?.name,
                      byId.get(d.architectureId ?? "")?.name,
                      ...d.materialIds.map((m) => byId.get(m)?.name),
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Zonder keuzes uit de bibliotheek"}
                  </div>
                  {d.notes && <div className="text-ink/60 mt-0.5 italic">{d.notes}</div>}
                  <div className="text-ink/40 mt-1">
                    {new Date(d.createdAt).toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })}
                    {d.parentId ? " · vervolg op eerdere fase" : ""}
                    {d.drawingId ? "" : " · zonder tekening"}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {nextPhase && (
                      <button className={ghostButtonClass} onClick={() => develop(d, nextPhase)}>
                        Uitwerken in {phaseById[nextPhase].short}
                      </button>
                    )}
                    <button className={ghostButtonClass} onClick={() => develop(d, d.phase)}>
                      Variant hierop
                    </button>
                    <button className="underline text-red-700 ml-auto" onClick={() => removeDesign(d)}>
                      Verwijderen
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {shown.length === 0 && pending === 0 && (
            <p className="text-sm text-ink/50 mt-6">Nog geen ontwerpen in deze fase.</p>
          )}
        </section>
      </main>
    </div>
  );
}

function LibrarySelect(props: {
  label: string;
  items: LibraryItem[];
  value: string;
  onChange: (id: string) => void;
}) {
  const selected = props.items.find((i) => i.id === props.value);
  const categories = [...new Set(props.items.map((i) => i.category || "Overig"))];
  return (
    <label className="block text-sm">
      <span className="text-ink/70">{props.label}</span>
      <select
        className={`${inputClass} mt-1`}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      >
        <option value="">Vrij (model kiest)</option>
        {categories.map((cat) => (
          <optgroup key={cat} label={cat}>
            {props.items
              .filter((i) => (i.category || "Overig") === cat)
              .map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                  {i.supplier ? ` (${i.supplier})` : ""}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
      {selected && <span className="text-xs text-ink/50">{selected.description}</span>}
    </label>
  );
}
