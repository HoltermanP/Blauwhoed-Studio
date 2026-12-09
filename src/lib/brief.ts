import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { Brief } from "@/db/schema";

const BriefSchema = z.object({
  naam: z.string(),
  locatie: z.string(),
  samenvatting: z.string(),
  programma: z.string(),
  aantalWoningen: z.number().nullable(),
  woningtypen: z.array(z.string()),
  doelgroep: z.string(),
  bouwlagen: z.string(),
  buitenruimte: z.string(),
  duurzaamheid: z.string(),
  randvoorwaarden: z.array(z.string()),
});

export type ExtractedBrief = { naam: string; locatie: string; brief: Brief };

export const EMPTY_BRIEF: Brief = {
  samenvatting: "",
  programma: "",
  aantalWoningen: null,
  woningtypen: [],
  doelgroep: "",
  bouwlagen: "",
  buitenruimte: "",
  duurzaamheid: "",
  randvoorwaarden: [],
};

export const canExtract = () => Boolean(process.env.ANTHROPIC_API_KEY);

const SYSTEM = `Je leest de omschrijving van een woningbouwproject en haalt er de gegevens uit die een ontwerper nodig heeft.
Neem alleen over wat in de tekst staat. Staat iets er niet in, laat het veld dan leeg (lege tekst, lege lijst of null); vul niets aan uit eigen kennis.
Schrijf Nederlands, kort en zakelijk. "samenvatting" is hooguit drie zinnen. "programma" beschrijft wat er gebouwd wordt (aantallen, functies, voorzieningen). "bouwlagen" beschrijft hoogte en bouwvorm. "randvoorwaarden" zijn harde eisen uit bestemmingsplan, opdrachtgever of locatie, elk als één korte regel.`;

/** Haalt de vaste velden uit de tekst van het omschrijvingsdocument. */
export async function extractBrief(text: string): Promise<ExtractedBrief> {
  const client = new Anthropic();
  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(BriefSchema) },
    // Weigert het model, dan neemt een ander model het verzoek over.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    messages: [{ role: "user", content: `<projectomschrijving>\n${text}\n</projectomschrijving>` }],
  });
  if (response.stop_reason === "refusal") {
    throw new Error("Het model wilde dit document niet verwerken.");
  }
  if (response.stop_reason === "max_tokens" || !response.parsed_output) {
    throw new Error("De gegevens konden niet uit het document gehaald worden.");
  }
  const { naam, locatie, ...brief } = response.parsed_output;
  return { naam, locatie, brief };
}

export function extractError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return "ANTHROPIC_API_KEY is ongeldig.";
  if (err instanceof Anthropic.RateLimitError) return "Te veel verzoeken aan Claude, probeer het zo opnieuw.";
  if (err instanceof Anthropic.APIError) return `Claude gaf een fout (${err.status ?? "netwerk"}).`;
  return err instanceof Error ? err.message : String(err);
}
