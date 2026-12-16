import { DEMO_TODAY, daysBetween } from "../format";
import { SPECS } from "./specs";

export type EventKind = "earnings" | "katalysator" | "makro" | "dividende";

export interface CalendarEvent {
  id: string;
  date: string; // ISO day; for vague catalysts the earliest plausible day
  dateLabel?: string; // e.g. "Q1 2027" when only a window is known
  kind: EventKind;
  ticker?: string;
  title: string;
  note?: string;
  tentative?: boolean;
}

const earnings: CalendarEvent[] = SPECS.map((s) => ({
  id: `e-${s.ticker}`,
  date: s.nextEarnings,
  kind: "earnings",
  ticker: s.ticker,
  title: `${s.name}: Quartalszahlen`,
  note: "Termin laut Unternehmen, Uhrzeit nach US-Börsenschluss",
}));

/** Catalysts from the founder's own Alphabet research. */
const catalysts: CalendarEvent[] = [
  { id: "c-g1", date: "2026-12-18", dateLabel: "Dez. 2026 – Q1 2027", kind: "katalysator", ticker: "GOOGL", title: "Neue Gemini- und DeepMind-Releases", note: "Modelle, die Cloud- und Suchprodukte verbessern", tentative: true },
  { id: "c-g2", date: "2027-01-05", dateLabel: "kommende Wochen", kind: "katalysator", ticker: "GOOGL", title: "Gemini Enterprise & Consumer Agents", note: "Breiter Marktstart der Agenten", tentative: true },
  { id: "c-g3", date: "2027-02-03", kind: "katalysator", ticker: "GOOGL", title: "Q4-Zahlen: Cloud- und Search-Wachstum", note: "Wichtigster Prüfpunkt der These" },
  { id: "c-g4", date: "2027-06-30", dateLabel: "GJ 2027", kind: "katalysator", ticker: "GOOGL", title: "TPU-Monetarisierung", note: "Verkauf eigener KI-Chips an Dritte", tentative: true },
  { id: "c-n1", date: "2027-03-16", dateLabel: "März 2027", kind: "katalysator", ticker: "NVDA", title: "Entwicklerkonferenz mit neuer Chip-Generation", tentative: true },
  { id: "c-m1", date: "2027-01-12", dateLabel: "Jan. 2027", kind: "katalysator", ticker: "MSFT", title: "Neue Copilot-Preise treten in Kraft", tentative: true },
];

const macro: CalendarEvent[] = [
  { id: "m1", date: "2027-01-08", kind: "makro", title: "US-Arbeitsmarktbericht", tentative: true },
  { id: "m2", date: "2027-01-13", kind: "makro", title: "US-Inflationsdaten (CPI)", tentative: true },
  { id: "m3", date: "2027-01-27", kind: "makro", title: "Zinsentscheid der US-Notenbank", tentative: true },
  { id: "m4", date: "2026-12-18", kind: "makro", title: "Großer Verfallstag an den Terminbörsen", tentative: true },
];

const dividends: CalendarEvent[] = [
  { id: "d1", date: "2027-01-09", kind: "dividende", ticker: "MSFT", title: "Microsoft: Ex-Dividende", tentative: true },
  { id: "d2", date: "2027-02-14", kind: "dividende", ticker: "KO", title: "Coca-Cola: Ex-Dividende", tentative: true },
];

export const EVENTS: CalendarEvent[] = [...earnings, ...catalysts, ...macro, ...dividends].sort((a, b) =>
  a.date.localeCompare(b.date),
);

export function upcoming(filter?: (e: CalendarEvent) => boolean, limit = 50): CalendarEvent[] {
  return EVENTS.filter((e) => daysBetween(DEMO_TODAY, e.date) >= 0 && (!filter || filter(e))).slice(0, limit);
}

export const KIND_LABEL: Record<EventKind, string> = {
  earnings: "Zahlen",
  katalysator: "Katalysator",
  makro: "Makro",
  dividende: "Dividende",
};
