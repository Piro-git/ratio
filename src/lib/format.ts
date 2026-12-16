// German number and date formatting used everywhere in the UI.

/** Fixed "today" for the demo data set. Real data will replace this with the market date. */
export const DEMO_TODAY = "2026-12-16";

const nf = (d: number) =>
  new Intl.NumberFormat("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });

export function fmtNum(v: number | null | undefined, d = 0): string {
  if (v == null || !Number.isFinite(v)) return "–";
  return nf(d).format(v);
}

export function fmtMoney(v: number | null | undefined, d = 2, cur = "$"): string {
  if (v == null || !Number.isFinite(v)) return "–";
  return `${nf(d).format(v)} ${cur}`;
}

/** Values in billions (Mrd.) → readable large amounts. */
export function fmtBig(bn: number | null | undefined, cur = "$"): string {
  if (bn == null || !Number.isFinite(bn)) return "–";
  const a = Math.abs(bn);
  if (a >= 1000) return `${nf(2).format(bn / 1000)} Bio. ${cur}`;
  if (a >= 100) return `${nf(0).format(bn)} Mrd. ${cur}`;
  if (a >= 1) return `${nf(1).format(bn)} Mrd. ${cur}`;
  return `${nf(0).format(bn * 1000)} Mio. ${cur}`;
}

/** Percent from a ratio (0.262 → "+26,2 %"). */
export function fmtPct(ratio: number | null | undefined, d = 1, sign = false): string {
  if (ratio == null || !Number.isFinite(ratio)) return "–";
  const v = ratio * 100;
  const s = sign ? (v > 0 ? "+" : v < 0 ? "−" : "") : v < 0 ? "−" : "";
  return `${s}${nf(d).format(Math.abs(v))} %`;
}

/** Percentage points from a ratio difference (0.02 → "+2,0 pp"). */
export function fmtPp(ratio: number | null | undefined, d = 1): string {
  if (ratio == null || !Number.isFinite(ratio)) return "–";
  const v = ratio * 100;
  return `${v > 0 ? "+" : v < 0 ? "−" : ""}${nf(d).format(Math.abs(v))} pp`;
}

export function fmtMult(v: number | null | undefined, d = 1): string {
  if (v == null || !Number.isFinite(v)) return "–";
  return `${v < 0 ? "−" : ""}${nf(d).format(Math.abs(v))}×`;
}

const MONTHS = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
const MONTHS_LONG = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];
const DAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

/** ISO date (YYYY-MM-DD) parsed as a UTC calendar day. */
export function parseDay(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function fmtDate(iso: string, withYear = true): string {
  const dt = parseDay(iso);
  const s = `${dt.getUTCDate()}. ${MONTHS[dt.getUTCMonth()]}`;
  return withYear ? `${s} ${dt.getUTCFullYear()}` : s;
}

export function fmtDateLong(iso: string): string {
  const dt = parseDay(iso);
  return `${DAYS[dt.getUTCDay()]}, ${dt.getUTCDate()}. ${MONTHS_LONG[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
}

export function monthShort(iso: string): string {
  return MONTHS[parseDay(iso).getUTCMonth()];
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((parseDay(toIso).getTime() - parseDay(fromIso).getTime()) / 864e5);
}

export function addDays(iso: string, n: number): string {
  const dt = parseDay(iso);
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().slice(0, 10);
}

export function fmtAgo(hours: number): string {
  if (hours < 1) return "gerade eben";
  if (hours < 24) return `vor ${Math.round(hours)} Std.`;
  const d = Math.round(hours / 24);
  return d === 1 ? "gestern" : `vor ${d} Tagen`;
}

export function inDays(n: number): string {
  if (n === 0) return "heute";
  if (n === 1) return "morgen";
  if (n < 0) return `vor ${-n} Tagen`;
  return `in ${n} Tagen`;
}
