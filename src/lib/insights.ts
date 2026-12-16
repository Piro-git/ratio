// Turns computed metrics into plain-language answers. Rule-based and deterministic:
// the engine decides the status, text only explains it (an LLM may rephrase later,
// but never changes a number or a status).

import type { Company } from "./data/companies";
import type { Scenario } from "./engine/metrics";
import { fmtMult, fmtPct } from "./format";

export type Status = "good" | "ok" | "bad" | "na";

export interface Answer {
  id: string;
  question: string;
  status: Status;
  value: string;
  metric: string;
  glossary: string;
  text: string;
}

export function fiveAnswers(c: Company): Answer[] {
  const m = c.m;
  const g = m.revenueGrowth;
  const em = m.ebitMargin ?? 0;
  const fcfM = m.fcfMargin ?? 0;
  const spread = m.spread;
  const peVs = m.pe != null ? m.pe / c.peMedian5y - 1 : null;

  return [
    {
      id: "wachstum", question: "Wächst das Unternehmen?", metric: "Umsatzwachstum", glossary: "revenueGrowth",
      value: fmtPct(g, 1, true),
      status: g > 0.1 ? "good" : g > 0.03 ? "ok" : "bad",
      text: g > 0.1
        ? `Ja, deutlich. Der Umsatz der letzten 12 Monate liegt ${fmtPct(g)} über dem Vorjahr.`
        : g > 0.03
          ? `Moderat. Der Umsatz wächst um ${fmtPct(g)}, etwa im Tempo der Wirtschaft.`
          : `Kaum. Mit ${fmtPct(g, 1, true)} tritt der Umsatz auf der Stelle.`,
    },
    {
      id: "profitabel", question: "Verdient es Geld?", metric: "EBIT-Marge", glossary: "ebitMargin",
      value: fmtPct(em),
      status: em > 0.2 ? "good" : em > 0.08 ? "ok" : "bad",
      text: em > 0.3
        ? `Außergewöhnlich gut. Von jedem Dollar Umsatz bleiben ${Math.round(em * 100)} Cent als operativer Gewinn.`
        : em > 0.2
          ? `Ja, solide. Die EBIT-Marge von ${fmtPct(em)} zeigt Preissetzungsmacht.`
          : em > 0.08
            ? `Ja, aber mit dünner Marge (${fmtPct(em)}). Kostensteigerungen treffen den Gewinn schnell.`
            : `Kaum. Mit ${fmtPct(em)} Marge ist der Gewinn anfällig.`,
    },
    {
      id: "cash", question: "Bleibt echtes Geld übrig?", metric: "Free Cashflow", glossary: "fcf",
      value: fmtPct(fcfM),
      status: fcfM > 0.15 ? "good" : fcfM > 0.03 ? "ok" : "bad",
      text: fcfM < 0
        ? `Nein, derzeit nicht. Die Investitionen übersteigen den operativen Cashflow, der Free Cashflow ist negativ.`
        : fcfM > 0.15
          ? `Ja, viel. ${fmtPct(fcfM)} des Umsatzes bleiben nach allen Investitionen als Free Cashflow.`
          : `Etwas. ${fmtPct(fcfM)} des Umsatzes bleiben übrig, hohe Investitionen drücken den Wert.`,
    },
    {
      id: "kapital", question: "Nutzt es sein Kapital gut?", metric: "ROIC vs. WACC", glossary: "spread",
      value: spread == null ? "–" : `${fmtPct(m.roic, 0)} vs. ${fmtPct(m.wacc)}`,
      status: spread == null ? "na" : spread > 0.08 ? "good" : spread > 0 ? "ok" : "bad",
      text: spread == null
        ? "Nicht sinnvoll berechenbar, das investierte Kapital ist negativ."
        : spread > 0.08
          ? `Sehr gut. Die Kapitalrendite liegt ${Math.round(spread * 100)} Prozentpunkte über den Kapitalkosten, das Unternehmen schafft Wert.`
          : spread > 0
            ? "Ja, knapp. Der ROIC liegt leicht über den Kapitalkosten."
            : "Nein. Der ROIC liegt unter den Kapitalkosten, Wachstum vernichtet derzeit Wert.",
    },
    {
      id: "preis", question: "Ist der Preis angemessen?", metric: "KGV vs. 5-J.-Schnitt", glossary: "kgv",
      value: `${fmtMult(m.pe)} (Ø ${fmtMult(c.peMedian5y, 0)})`,
      status: peVs == null ? "na" : peVs < -0.1 ? "good" : peVs < 0.15 ? "ok" : "bad",
      text: peVs == null
        ? "Das KGV ist nicht aussagekräftig."
        : peVs < -0.1
          ? `Eher günstig. Das KGV liegt ${fmtPct(-peVs, 0)} unter dem eigenen 5-Jahres-Schnitt, das PEG bei ${fmtMult(m.peg)}.`
          : peVs < 0.15
            ? `Im normalen Rahmen. Das KGV liegt nahe am eigenen 5-Jahres-Schnitt, das PEG bei ${fmtMult(m.peg)}.`
            : `Eher teuer. Das KGV liegt ${fmtPct(peVs, 0)} über dem eigenen 5-Jahres-Schnitt, das PEG bei ${fmtMult(m.peg)}.`,
    },
  ];
}

export const STATUS_LABEL: Record<Status, string> = { good: "Stark", ok: "Solide", bad: "Schwach", na: "k. A." };

// ---------- ratings ----------

export type RatingKey = "tech" | "moat" | "wachstum" | "bewertung" | "bilanz" | "cashflow" | "momentum" | "innovation";

export const RATING_LABELS: Record<RatingKey, string> = {
  tech: "Technologie",
  moat: "Burggraben",
  wachstum: "Wachstum",
  bewertung: "Bewertung",
  bilanz: "Bilanz",
  cashflow: "Cashflow-Qualität",
  momentum: "Momentum",
  innovation: "Innovation",
};

export type Ratings = Record<RatingKey, number>;

const clamp = (v: number) => Math.max(1, Math.min(10, Math.round(v * 2) / 2));

/** Starting point for the user's own rating; derived from metrics where possible. */
export function suggestedRatings(c: Company): Ratings {
  if (c.ticker === "GOOGL") {
    // From the founder's own analysis
    return { tech: 9.5, moat: 9.5, wachstum: 9, bewertung: 8, bilanz: 8, cashflow: 4, momentum: 6, innovation: 9.5 };
  }
  const m = c.m;
  const peVs = m.pe != null ? m.pe / c.peMedian5y - 1 : 0.3;
  return {
    tech: clamp(5 + (m.ebitMargin ?? 0) * 10),
    moat: clamp(4 + (m.roic ?? 0) * 10),
    wachstum: clamp(4 + m.revenueGrowth * 20),
    bewertung: clamp(7 - peVs * 10),
    bilanz: clamp(8 - (m.netDebtToEbitda ?? 0) * 2),
    cashflow: clamp(4 + (m.fcfMargin ?? 0) * 20),
    momentum: clamp(5 + m.ret1y * 6),
    innovation: clamp(5 + c.capexEnd * 15),
  };
}

export function ratingScore(r: Ratings): number {
  const v = Object.values(r);
  return v.reduce((a, b) => a + b, 0) / v.length;
}

// ---------- scenarios ----------

export function suggestedScenarios(c: Company): Scenario[] {
  if (c.ticker === "GOOGL") {
    return [
      { id: "bull", low: 420, high: 500, probability: 0.25 },
      { id: "base", low: 330, high: 390, probability: 0.55 },
      { id: "bear", low: 220, high: 270, probability: 0.2 },
    ];
  }
  const base = c.fwdEps * c.peMedian5y;
  const round = (v: number) => (v > 200 ? Math.round(v / 10) * 10 : Math.round(v));
  return [
    { id: "bull", low: round(base * 1.18), high: round(base * 1.4), probability: 0.25 },
    { id: "base", low: round(base * 0.92), high: round(base * 1.08), probability: 0.55 },
    { id: "bear", low: round(c.price * 0.62), high: round(c.price * 0.8), probability: 0.2 },
  ];
}

export const SCENARIO_LABEL: Record<Scenario["id"], string> = { bull: "Bull", base: "Base", bear: "Bear" };

// ---------- thesis ----------

export interface Kpi {
  id: string;
  label: string;
  status: "offen" | "erfüllt" | "verfehlt";
}

export interface Thesis {
  text: string;
  kpis: Kpi[];
  updated: string;
}

export function suggestedThesis(c: Company): Thesis {
  if (c.ticker === "GOOGL") {
    return {
      text: "Alphabet ist mehr als eine Suchmaschine: Mit Gemini, eigenen TPU-Chips und Google Cloud besitzt das Unternehmen den kompletten KI-Stack. Die Suche bleibt die Gelddruckmaschine, Cloud wird zum zweiten Standbein. Die Bewertung liegt unter dem eigenen Schnitt, obwohl das Wachstum hoch bleibt.",
      kpis: [
        { id: "k1", label: "Gesamtumsatz Q4 > ca. 130 Mrd $", status: "offen" },
        { id: "k2", label: "Google Cloud weiterhin außergewöhnlich hohes Wachstum", status: "offen" },
        { id: "k3", label: "Search-Wachstum Wiederbeschleunigung > 12 %", status: "offen" },
      ],
      updated: "2026-12-10",
    };
  }
  return { text: "", kpis: [], updated: "" };
}

// ---------- reverse valuation ----------

/** Which yearly EPS growth over n years justifies today's price at a terminal P/E. */
export function impliedGrowth(price: number, epsNow: number, terminalPe: number, years = 5, required = 0.09): number | null {
  if (epsNow <= 0 || terminalPe <= 0) return null;
  // price = eps * (1+g)^n * pe / (1+r)^n  →  (1+g) = (price*(1+r)^n/(eps*pe))^(1/n)
  return Math.pow((price * Math.pow(1 + required, years)) / (epsNow * terminalPe), 1 / years) - 1;
}
