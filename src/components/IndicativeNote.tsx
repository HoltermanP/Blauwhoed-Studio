/** Plattegronden en interieurs zijn niet uit tekeningen afgeleid. */
export function IndicativeNote() {
  return (
    <span className="absolute inset-x-0 bottom-0 bg-black/70 px-1 py-0.5 text-center text-[9px] leading-tight text-white pointer-events-none">
      Voorbeeld, niet de werkelijke indeling
    </span>
  );
}
