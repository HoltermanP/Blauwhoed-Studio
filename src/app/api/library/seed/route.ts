import { NextResponse } from "next/server";
import { failure } from "@/lib/apiHelpers";
import { seedLibrary, type LibraryInput } from "@/lib/studioStore";
import seed from "@/data/librarySeed.json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Laadt de startset; items die al bestaan (ook aangepaste) blijven zoals ze zijn. */
export async function POST() {
  try {
    const added = await seedLibrary(seed as LibraryInput[]);
    return NextResponse.json({ added, total: seed.length });
  } catch (err) {
    return failure(err);
  }
}
