import "server-only";
import { NextResponse } from "next/server";

export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export function failure(err: unknown) {
  console.error(err);
  const message = err instanceof Error ? err.message.slice(0, 300) : String(err);
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function readBody<T>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export const text = (v: unknown, max = 500): string =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
