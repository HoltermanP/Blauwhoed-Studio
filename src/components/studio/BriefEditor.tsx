"use client";

import { useState } from "react";
import type { Brief } from "@/db/schema";
import { api } from "@/lib/client/api";
import { ghostButtonClass, inputClass } from "./StudioNav";

type Form = {
  name: string;
  location: string;
  samenvatting: string;
  programma: string;
  aantalWoningen: string;
  woningtypen: string;
  doelgroep: string;
  bouwlagen: string;
  buitenruimte: string;
  duurzaamheid: string;
  randvoorwaarden: string;
};

const rows: { key: keyof Form; label: string; lines?: number }[] = [
  { key: "name", label: "Naam" },
  { key: "location", label: "Locatie" },
  { key: "samenvatting", label: "Samenvatting", lines: 3 },
  { key: "programma", label: "Programma", lines: 3 },
  { key: "aantalWoningen", label: "Aantal woningen" },
  { key: "woningtypen", label: "Woningtypen (één per regel)", lines: 3 },
  { key: "doelgroep", label: "Doelgroep", lines: 2 },
  { key: "bouwlagen", label: "Hoogte en bouwvorm", lines: 2 },
  { key: "buitenruimte", label: "Buitenruimte", lines: 2 },
  { key: "duurzaamheid", label: "Duurzaamheid", lines: 2 },
  { key: "randvoorwaarden", label: "Randvoorwaarden (één per regel)", lines: 4 },
];

const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

export function BriefEditor(props: {
  project: { id: string; name: string; location: string; brief: Brief | null };
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const b = props.project.brief;
  const [form, setForm] = useState<Form>({
    name: props.project.name,
    location: props.project.location,
    samenvatting: b?.samenvatting ?? "",
    programma: b?.programma ?? "",
    aantalWoningen: b?.aantalWoningen ? String(b.aantalWoningen) : "",
    woningtypen: (b?.woningtypen ?? []).join("\n"),
    doelgroep: b?.doelgroep ?? "",
    bouwlagen: b?.bouwlagen ?? "",
    buitenruimte: b?.buitenruimte ?? "",
    duurzaamheid: b?.duurzaamheid ?? "",
    randvoorwaarden: (b?.randvoorwaarden ?? []).join("\n"),
  });
  const [open, setOpen] = useState(!b);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await api(`/api/projects/${props.project.id}`, {
        method: "PATCH",
        json: {
          name: form.name,
          location: form.location,
          brief: {
            ...form,
            aantalWoningen: form.aantalWoningen ? Number(form.aantalWoningen) : null,
            woningtypen: lines(form.woningtypen),
            randvoorwaarden: lines(form.randvoorwaarden),
          },
        },
      });
      setDirty(false);
      props.onSaved();
    } catch (e) {
      props.onError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <div className="text-sm mt-1">
        <p className="text-ink/70">{b?.samenvatting || b?.programma || "Geen samenvatting."}</p>
        <dl className="mt-2 text-xs text-ink/60 space-y-0.5">
          {b?.aantalWoningen ? <div>{b.aantalWoningen} woningen</div> : null}
          {b?.bouwlagen && <div>{b.bouwlagen}</div>}
          {b?.doelgroep && <div>{b.doelgroep}</div>}
          {b?.randvoorwaarden.length ? <div>{b.randvoorwaarden.length} randvoorwaarden</div> : null}
        </dl>
        <button className={`${ghostButtonClass} mt-3`} onClick={() => setOpen(true)}>
          Gegevens bekijken en wijzigen
        </button>
      </div>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      {rows.map((r) => (
        <label key={r.key} className="block text-xs">
          <span className="text-ink/60">{r.label}</span>
          {r.lines ? (
            <textarea
              className={`${inputClass} mt-0.5`}
              rows={r.lines}
              value={form[r.key]}
              onChange={(e) => {
                setForm({ ...form, [r.key]: e.target.value });
                setDirty(true);
              }}
            />
          ) : (
            <input
              className={`${inputClass} mt-0.5`}
              inputMode={r.key === "aantalWoningen" ? "numeric" : undefined}
              value={form[r.key]}
              onChange={(e) => {
                setForm({ ...form, [r.key]: e.target.value });
                setDirty(true);
              }}
            />
          )}
        </label>
      ))}
      <div className="flex gap-2 pt-1">
        <button className={ghostButtonClass} onClick={save} disabled={!dirty || saving}>
          {saving ? "Opslaan…" : "Opslaan"}
        </button>
        {b && !dirty && (
          <button className="text-xs underline" onClick={() => setOpen(false)}>
            Inklappen
          </button>
        )}
      </div>
    </div>
  );
}
