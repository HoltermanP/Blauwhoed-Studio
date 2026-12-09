"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { readDocumentText } from "@/lib/client/documents";
import { Notice, StudioNav, buttonClass, inputClass } from "./StudioNav";

type ProjectRow = {
  id: string;
  name: string;
  location: string;
  brief: { samenvatting: string; aantalWoningen: number | null } | null;
  createdAt: string;
  designCount: number;
};

export function ProjectList() {
  const router = useRouter();
  const [rows, setRows] = useState<ProjectRow[] | null>(null);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [doc, setDoc] = useState<{ file: string; text: string } | null>(null);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    api<ProjectRow[]>("/api/projects").then(setRows, (e: Error) => setError(e.message));
  }, []);

  async function pickDocument(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy("Document lezen…");
    try {
      setDoc({ file: file.name, text: await readDocumentText(file) });
    } catch (e) {
      setDoc(null);
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(doc ? "Omschrijving uitlezen en project aanmaken…" : "Project aanmaken…");
    try {
      const out = await api<{ id: string; warning?: string }>("/api/projects", {
        method: "POST",
        json: { name, location, sourceText: doc?.text ?? "" },
      });
      if (out.warning) sessionStorage.setItem(`melding:${out.id}`, out.warning);
      router.push(`/projecten/${out.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy("");
    }
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <StudioNav />
      <main className="mx-auto max-w-7xl px-6 py-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <section>
          <h1 className="font-display text-3xl">Projecten</h1>
          <p className="text-sm text-ink/60 mt-1">
            Van grove schets naar definitief ontwerp, per project en per fase.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {rows === null && !error && <p className="text-sm text-ink/50">Laden…</p>}
            {rows?.length === 0 && (
              <p className="text-sm text-ink/60">Nog geen projecten. Maak rechts het eerste aan.</p>
            )}
            {rows?.map((p) => (
              <Link
                key={p.id}
                href={`/projecten/${p.id}`}
                className="rounded-xl bg-white border border-black/10 p-4 hover:border-moss transition-colors"
              >
                <div className="font-display text-xl">{p.name}</div>
                <div className="text-xs text-ink/60 mt-0.5">
                  {[p.location, p.brief?.aantalWoningen ? `${p.brief.aantalWoningen} woningen` : ""]
                    .filter(Boolean)
                    .join(" · ") || "Nog geen gegevens"}
                </div>
                {p.brief?.samenvatting && (
                  <p className="text-sm text-ink/70 mt-2 line-clamp-3">{p.brief.samenvatting}</p>
                )}
                <div className="text-xs text-ink/50 mt-3">
                  {p.designCount} {p.designCount === 1 ? "ontwerp" : "ontwerpen"} ·{" "}
                  {new Date(p.createdAt).toLocaleDateString("nl-NL")}
                </div>
              </Link>
            ))}
          </div>
        </section>

        <aside>
          <form onSubmit={create} className="rounded-xl bg-white border border-black/10 p-5 space-y-3">
            <h2 className="font-display text-xl">Nieuw project</h2>
            <label className="block text-sm">
              <span className="text-ink/70">Projectomschrijving (PDF, Word of tekst)</span>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.md,.json"
                className="mt-1 block w-full text-sm"
                onChange={(e) => pickDocument(e.target.files?.[0])}
              />
            </label>
            {doc && (
              <p className="text-xs text-ink/60">
                {doc.file}: {doc.text.length.toLocaleString("nl-NL")} tekens gelezen. Naam, locatie en
                programma worden eruit gehaald.
              </p>
            )}
            <label className="block text-sm">
              <span className="text-ink/70">Naam{doc ? " (leeg = uit document)" : ""}</span>
              <input className={`${inputClass} mt-1`} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="text-ink/70">Locatie</span>
              <input
                className={`${inputClass} mt-1`}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </label>
            {error && <Notice kind="error">{error}</Notice>}
            <button className={buttonClass} disabled={Boolean(busy) || (!name.trim() && !doc)}>
              {busy || "Project aanmaken"}
            </button>
          </form>
        </aside>
      </main>
    </div>
  );
}
