declare module "dxf" {
  export class Helper {
    constructor(contents: string);
    parsed: {
      header?: { insUnits?: number };
      tables?: { layers?: Record<string, unknown> };
      entities?: unknown[];
    };
    toSVG(): string;
  }
}

declare module "mammoth/mammoth.browser" {
  export function extractRawText(input: { arrayBuffer: ArrayBuffer }): Promise<{ value: string }>;
}
