"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LIBRARY_KINDS, type LibraryKind } from "@/data/phases";
import { api, libraryImageUrl, type LibraryItem } from "@/lib/client/api";
import { Notice, StudioNav, buttonClass, ghostButtonClass, inputClass } from "./StudioNav";

type Draft = Partial<LibraryItem> & { kind: LibraryKind };

const fields: { key: keyof LibraryItem; label: string; area?: boolean; hint?: string }[] = [
  { key: "name", label: "Naam" },
  { key: "category", label: "Categorie" },
  { key: "supplier", label: "Aanbieder of fabrikant" },
  { key: "description", label: "Omschrijving", area: true },
  {
    key: "prompt",
    label: "Uiterlijk voor het beeldmodel (Engels)",
    area: true,
    hint: "Beschrijf vorm, materiaal, kleur en detaillering. Dit gaat letterlijk naar het model.",
  },
  { key: "sourceName", label: "Bron" },
  { key: "sourceUrl", label: "Webadres bron" },
];

export function LibraryManager() {
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [kind, setKind] = useState<LibraryKind>("concept");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      api<LibraryItem[]>("/api/library").then(setItems, (e: Error) =>
        setMessage({ kind: "error", text: e.message })
      ),
    []
  );
  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter(
      (i) =>
        i.kind === kind &&
        (!q || `${i.name} ${i.category} ${i.supplier ?? ""} ${i.description}`.toLowerCase().includes(q))
    );
  }, [items, kind, query]);

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setMessage(null);
    try {
      const text = await action();
      await load();
      setMessage({ kind: "ok", text });
    } catch (e) {
      setMessage({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const seed = () =>
    run(async () => {
      const out = await api<{ added: number; total: number }>("/api/library/seed", { method: "POST" });
      return out.added
        ? `${out.added} items toegevoegd uit de startset.`
        : "De startset stond er al; er is niets gewijzigd.";
    });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    run(async () => {
      await api("/api/library", { method: "POST", json: draft });
      setDraft(null);
      return "Opgeslagen.";
    });
  };

  const remove = (item: LibraryItem) => {
    if (!confirm(`"${item.name}" uit de bibliotheek halen? Bestaande ontwerpen blijven staan.`)) return;
    run(async () => {
      await api(`/api/library?id=${item.id}`, { method: "DELETE" });
      return `"${item.name}" is uit de lijst gehaald.`;
    });
  };

  const [progress, setProgress] = useState("");

  /** Laat voor de genoemde items een voorbeeldbeeld maken, drie tegelijk. */
  async function generateImages(targets: LibraryItem[]) {
    setBusy(true);
    setMessage(null);
    const queue = [...targets];
    let done = 0;
    const failed: string[] = [];
    setProgress(`0 van ${targets.length} beelden klaar…`);
    await Promise.all(
      Array.from({ length: Math.min(3, queue.length) }, async () => {
        for (let item = queue.shift(); item; item = queue.shift()) {
          const id = item.id;
          try {
            const out = await api<{ imageAt: string }>(`/api/library/${id}/image`, { method: "POST" });
            setItems((all) => all?.map((i) => (i.id === id ? { ...i, imageAt: out.imageAt } : i)) ?? all);
          } catch (e) {
            failed.push(`${item.name}: ${(e as Error).message}`);
          }
          setProgress(`${++done} van ${targets.length} beelden klaar…`);
        }
      })
    );
    setProgress("");
    setBusy(false);
    setMessage(
      failed.length
        ? { kind: "error", text: `${failed.length} mislukt. ${failed[0]}` }
        : { kind: "ok", text: `${targets.length} ${targets.length === 1 ? "beeld" : "beelden"} gemaakt.` }
    );
  }

  const uploadImage = (item: LibraryItem, file: File | undefined) => {
    if (!file) return;
    if (file.size > 4_000_000) {
      setMessage({ kind: "error", text: "Het beeld is groter dan 4 MB. Verklein het eerst." });
      return;
    }
    run(async () => {
      const form = new FormData();
      form.append("file", file);
      await api(`/api/library/${item.id}/image`, { method: "POST", body: form });
      return `Beeld bij "${item.name}" vervangen.`;
    });
  };

  const missing = (items ?? []).filter((i) => i.kind === kind && !i.imageAt);

  const count = (k: string) => (items ?? []).filter((i) => i.kind === k).length;

  return (
    <div className="min-h-screen bg-cream text-ink">
      <StudioNav />
      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl">Bibliotheek</h1>
            <p className="text-sm text-ink/60 mt-1">
              Concepten, architectuurstijlen en materialen waaruit je bij een ontwerp kiest.
            </p>
          </div>
          <div className="flex gap-2">
            <button className={ghostButtonClass} onClick={seed} disabled={busy}>
              Startset laden
            </button>
            {missing.length > 0 && (
              <button className={ghostButtonClass} onClick={() => generateImages(missing)} disabled={busy}>
                Ontbrekende beelden maken ({missing.length})
              </button>
            )}
            <button className={buttonClass} onClick={() => setDraft({ kind })} disabled={busy}>
              Nieuw item
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {LIBRARY_KINDS.map((k) => (
            <button
              key={k.id}
              onClick={() => setKind(k.id)}
              className={`px-3 py-1.5 rounded-md text-sm ${
                kind === k.id ? "bg-ink text-white" : "bg-white border border-black/10"
              }`}
            >
              {k.label} ({count(k.id)})
            </button>
          ))}
          <input
            className={`${inputClass} max-w-xs ml-auto`}
            placeholder="Zoeken"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {progress && (
          <div className="mt-4">
            <Notice kind="warn">{progress}</Notice>
          </div>
        )}
        {message && (
          <div className="mt-4">
            <Notice kind={message.kind}>{message.text}</Notice>
          </div>
        )}

        {draft && (
          <form onSubmit={save} className="mt-4 rounded-xl bg-white border border-black/10 p-5 grid gap-3 sm:grid-cols-2">
            <h2 className="font-display text-xl sm:col-span-2">
              {draft.id ? "Item wijzigen" : `Nieuw: ${LIBRARY_KINDS.find((k) => k.id === draft.kind)?.single}`}
            </h2>
            {fields.map((f) => (
              <label key={f.key} className={`block text-sm ${f.area ? "sm:col-span-2" : ""}`}>
                <span className="text-ink/70">{f.label}</span>
                {f.area ? (
                  <textarea
                    className={`${inputClass} mt-1`}
                    rows={3}
                    value={(draft[f.key] as string) ?? ""}
                    onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                  />
                ) : (
                  <input
                    className={`${inputClass} mt-1`}
                    value={(draft[f.key] as string) ?? ""}
                    onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                  />
                )}
                {f.hint && <span className="text-xs text-ink/50">{f.hint}</span>}
              </label>
            ))}
            <div className="sm:col-span-2 flex gap-2">
              <button className={buttonClass} disabled={busy || !draft.name?.trim()}>
                Opslaan
              </button>
              <button type="button" className={ghostButtonClass} onClick={() => setDraft(null)}>
                Annuleren
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items === null && <p className="text-sm text-ink/50">Laden…</p>}
          {items !== null && shown.length === 0 && (
            <p className="text-sm text-ink/60">
              {count(kind) === 0
                ? "Deze bibliotheek is leeg. Laad de startset of voeg zelf een item toe."
                : "Niets gevonden."}
            </p>
          )}
          {shown.map((i) => (
            <article key={i.id} className="rounded-xl bg-white border border-black/10 overflow-hidden flex flex-col">
              {libraryImageUrl(i) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={libraryImageUrl(i)!} alt="" loading="lazy" className="w-full aspect-[16/9] object-cover" />
              ) : (
                <div className="w-full aspect-[16/9] bg-sand/60 grid place-items-center text-xs text-ink/40">
                  Nog geen beeld
                </div>
              )}
              <div className="p-4 flex flex-col flex-1">
              <div className="text-[10px] uppercase tracking-widest text-ink/50">
                {[i.category, i.supplier].filter(Boolean).join(" · ")}
              </div>
              <h3 className="font-display text-lg mt-0.5">{i.name}</h3>
              <p className="text-sm text-ink/70 mt-1">{i.description}</p>
              <p className="text-xs text-ink/50 mt-2 italic">{i.prompt}</p>
              <div className="mt-auto pt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <button className="underline" onClick={() => generateImages([i])} disabled={busy}>
                  {i.imageAt ? "Nieuw beeld maken" : "Beeld maken"}
                </button>
                <label className="underline cursor-pointer">
                  Eigen beeld
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      uploadImage(i, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                {i.sourceUrl && (
                  <a href={i.sourceUrl} target="_blank" rel="noreferrer" className="underline text-ink/60">
                    {i.sourceName || "Bron"}
                  </a>
                )}
                <button
                  className="ml-auto underline"
                  onClick={() => {
                    setDraft({ ...i, kind: i.kind as LibraryKind });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Wijzigen
                </button>
                <button className="underline text-red-700" onClick={() => remove(i)} disabled={busy}>
                  Verwijderen
                </button>
              </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
