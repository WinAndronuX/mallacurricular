/**
 * Deterministically maps an arbitrary area/department code to a color class
 * pair, so any university's own area taxonomy renders with distinct,
 * consistent colors without hardcoding institution-specific codes.
 */
const PALETTE = [
  'bg-rose-950/80 text-rose-300 border-rose-800/50',
  'bg-amber-950/80 text-amber-300 border-amber-800/50',
  'bg-orange-950/80 text-orange-300 border-orange-800/50',
  'bg-cyan-950/80 text-cyan-300 border-cyan-800/50',
  'bg-amber-900/30 text-amber-200 border-amber-700/40',
  'bg-indigo-950/80 text-indigo-300 border-indigo-800/50',
  'bg-emerald-950/80 text-emerald-300 border-emerald-800/50',
  'bg-violet-950/80 text-violet-300 border-violet-800/50',
  'bg-sky-950/80 text-sky-300 border-sky-800/50',
  'bg-pink-950/80 text-pink-300 border-pink-800/50',
];

const FALLBACK = 'bg-slate-800 text-slate-300 border-slate-700';

export function areaColorClasses(areaCode: string | undefined): string {
  if (!areaCode) return FALLBACK;
  let hash = 0;
  for (let i = 0; i < areaCode.length; i++) {
    hash = (hash * 31 + areaCode.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}
