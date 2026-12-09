"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/projecten", label: "Projecten" },
  { href: "/bibliotheek", label: "Bibliotheek" },
  { href: "/", label: "Marketing Buiten Gewoon Wijk" },
];

export function StudioNav() {
  const path = usePathname();
  return (
    <header className="border-b border-black/10 bg-cream sticky top-0 z-20">
      <div className="mx-auto max-w-7xl px-6 h-14 flex items-center gap-8">
        <Link href="/projecten" className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-md grid place-items-center text-white text-sm font-bold bg-ink">
            B
          </span>
          <span className="font-display text-lg">Blauwhoed Studio</span>
        </Link>
        <nav className="flex gap-1 text-sm">
          {links.map((l) => {
            const active = l.href !== "/" && path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-1.5 rounded-md ${
                  active ? "bg-ink text-white" : "text-ink/70 hover:bg-black/5"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export const inputClass =
  "w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss";
export const buttonClass =
  "rounded-md bg-ink text-white px-4 py-2 text-sm font-medium hover:bg-ink/85 disabled:opacity-40 disabled:cursor-not-allowed";
export const ghostButtonClass =
  "rounded-md border border-black/15 bg-white px-3 py-1.5 text-sm hover:bg-black/5 disabled:opacity-40";

export function Notice({ kind, children }: { kind: "error" | "warn" | "ok"; children: React.ReactNode }) {
  const tone =
    kind === "error"
      ? "bg-red-50 border-red-200 text-red-800"
      : kind === "warn"
        ? "bg-amber-50 border-amber-200 text-amber-900"
        : "bg-emerald-50 border-emerald-200 text-emerald-900";
  return <div className={`rounded-md border px-3 py-2 text-sm ${tone}`}>{children}</div>;
}
