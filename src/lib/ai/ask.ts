// "Frag Ratio" — prototype answer engine. Rule-based so it runs offline; the
// production version sends the same context (metrics, news, glossary) to Claude
// Sonnet with a system prompt that forbids buy/sell advice. The contract stays:
// numbers come from the engine, every answer lists its sources.

import { getCompanies, getCompany, type Company } from "../data/companies";
import { GLOSSARY } from "../data/glossary";
import { newsFor } from "../data/news";
import { fmtMoney, fmtMult, fmtPct } from "../format";
import { fiveAnswers, STATUS_LABEL } from "../insights";

export interface AskAnswer {
  text: string[];
  sources: string[];
  refused?: boolean;
  links?: { label: string; href: string }[];
}

const ADVICE = /\b(soll ich|sollte ich|kaufen|verkaufen|einsteigen|aussteigen|all[- ]?in|nachkaufen|kursziel|wird .* steigen|lohnt sich)\b/i;

const TERMS: [RegExp, string][] = [
  [/\bpeg\b/i, "peg"],
  [/forward|fwd/i, "fwdKgv"],
  [/\bkgv\b|\bp\/?e\b|kurs-gewinn/i, "kgv"],
  [/ev\s*\/\s*ebitda/i, "evEbitda"],
  [/enterprise|\bev\b/i, "ev"],
  [/ebitda/i, "ebitda"],
  [/marge/i, "ebitMargin"],
  [/\bebit\b/i, "ebit"],
  [/rendite.*cash|fcf[- ]?rendite|fcf yield/i, "fcfYield"],
  [/free cash|freier cash|\bfcf\b/i, "fcf"],
  [/\broic\b|kapitalrendite/i, "roic"],
  [/\bwacc\b|kapitalkosten/i, "wacc"],
  [/\beps\b|gewinn je aktie/i, "eps"],
  [/\bbeta\b/i, "beta"],
  [/dividende/i, "dividendYield"],
  [/fair(er)? wert|fair value/i, "fairValue"],
  [/reverse|eingepreist/i, "reverse"],
];

function findCompanies(q: string): Company[] {
  const s = q.toLowerCase();
  return getCompanies().filter(
    (c) => new RegExp(`\\b${c.ticker.toLowerCase()}\\b`).test(s) || s.includes(c.name.toLowerCase()) || (c.ticker === "GOOGL" && s.includes("google")),
  );
}

function metricValue(key: string, c: Company): string | null {
  const m = c.m;
  const map: Record<string, string> = {
    kgv: fmtMult(m.pe), fwdKgv: fmtMult(m.fwdPe), peg: fmtMult(m.peg, 2), ev: `${Math.round(m.ev)} Mrd. $`,
    evEbitda: fmtMult(m.evEbitda), ebitda: `${Math.round(c.ttm.ebitda)} Mrd. $`, ebit: `${Math.round(c.ttm.ebit)} Mrd. $`,
    ebitMargin: fmtPct(m.ebitMargin), fcf: `${Math.round(c.ttm.fcf)} Mrd. $`, fcfYield: fmtPct(m.fcfYield),
    roic: fmtPct(m.roic), wacc: fmtPct(m.wacc), eps: fmtMoney(m.epsTtm), beta: c.beta.toLocaleString("de-DE"),
    dividendYield: fmtPct(c.dividendYield), fairValue: fmtMoney(m.fairValue),
  };
  return map[key] ?? null;
}

export function ask(question: string, contextTicker?: string): AskAnswer {
  const q = question.trim();
  const found = findCompanies(q);
  const ctx = found[0] ?? (contextTicker ? getCompany(contextTicker) : undefined);

  if (ADVICE.test(q)) {
    const text = [
      "Kauf- oder Verkaufsempfehlungen gebe ich nicht. Ob eine Aktie zu dir passt, hängt von deinen Zielen, deinem Zeithorizont und deinem Risiko ab.",
    ];
    if (ctx) {
      text.push(`Was ich dir zeigen kann: So schneidet ${ctx.name} bei den fünf Fragen ab.`);
      for (const a of fiveAnswers(ctx)) text.push(`• ${a.question} ${STATUS_LABEL[a.status]}: ${a.text}`);
    }
    return {
      text, refused: true,
      sources: ctx ? [`Kennzahlen-Engine (${ctx.ticker}, Demo-Daten)`] : [],
      links: ctx ? [{ label: "Im Bewertungslabor eigene Annahmen prüfen", href: `/aktie/${ctx.ticker}/bewertung` }] : [],
    };
  }

  const term = TERMS.find(([re]) => re.test(q));

  if (found.length >= 2 && /vergleich|vs\.?|oder|unterschied|besser/i.test(q)) {
    const [a, b] = found;
    const rows = [
      ["Umsatzwachstum", fmtPct(a.m.revenueGrowth), fmtPct(b.m.revenueGrowth)],
      ["EBIT-Marge", fmtPct(a.m.ebitMargin), fmtPct(b.m.ebitMargin)],
      ["ROIC", fmtPct(a.m.roic), fmtPct(b.m.roic)],
      ["KGV", fmtMult(a.m.pe), fmtMult(b.m.pe)],
      ["PEG", fmtMult(a.m.peg, 2), fmtMult(b.m.peg, 2)],
    ];
    return {
      text: [
        `${a.name} und ${b.name} im Überblick:`,
        ...rows.map(([k, x, y]) => `• ${k}: ${a.ticker} ${x} · ${b.ticker} ${y}`),
        a.m.revenueGrowth > b.m.revenueGrowth
          ? `${a.name} wächst schneller. ${(a.m.pe ?? 99) < (b.m.pe ?? 99) ? "Und ist nach KGV sogar günstiger." : "Dafür zahlst du nach KGV mehr."}`
          : `${b.name} wächst schneller. ${(b.m.pe ?? 99) < (a.m.pe ?? 99) ? "Und ist nach KGV sogar günstiger." : "Dafür zahlst du nach KGV mehr."}`,
      ],
      sources: [`Kennzahlen-Engine (${a.ticker}, ${b.ticker}, Demo-Daten)`],
      links: [{ label: "Im Vergleich öffnen", href: `/maerkte/vergleich?t=${a.ticker},${b.ticker}` }],
    };
  }

  if (term) {
    const g = GLOSSARY[term[1]];
    const text = [`${g.name}: ${g.short}`, g.meaning];
    if (g.formula) text.push(`Formel: ${g.formula}`);
    if (g.good) text.push(`Einordnung: ${g.good}`);
    const v = ctx ? metricValue(term[1], ctx) : null;
    if (ctx && v) text.push(`Bei ${ctx.name} liegt der Wert aktuell bei ${v}.`);
    return {
      text,
      sources: ["Ratio-Glossar", ...(ctx && v ? [`Kennzahlen-Engine (${ctx.ticker}, Demo-Daten)`] : [])],
      links: g.lesson ? [{ label: "Passende Lektion öffnen", href: `/lernen/${g.lesson}` }] : [],
    };
  }

  if (ctx && /news|nachricht|warum|fällt|steigt|passiert/i.test(q)) {
    const items = newsFor(ctx.ticker).slice(0, 3);
    if (items.length) {
      return {
        text: [`Die wichtigsten Meldungen zu ${ctx.name}:`, ...items.map((n) => `• ${n.title}. ${n.why}`)],
        sources: items.map((n) => `${n.source}: „${n.title}“`),
        links: [{ label: "Alle News zur Aktie", href: `/aktie/${ctx.ticker}/news` }],
      };
    }
  }

  if (ctx) {
    const answers = fiveAnswers(ctx);
    return {
      text: [
        `${ctx.name} in fünf Fragen:`,
        ...answers.map((a) => `• ${a.question} ${STATUS_LABEL[a.status]}: ${a.text}`),
      ],
      sources: [`Kennzahlen-Engine (${ctx.ticker}, Demo-Daten)`],
      links: [{ label: `${ctx.name} öffnen`, href: `/aktie/${ctx.ticker}` }],
    };
  }

  return {
    text: [
      "Dazu habe ich im Prototyp noch keine Antwort. Ich kann Kennzahlen erklären, eine Aktie in fünf Fragen zusammenfassen, zwei Aktien vergleichen oder News einordnen.",
      "Probier zum Beispiel: „Was ist ein PEG?“, „Wie steht Nvidia da?“ oder „Vergleich Alphabet und Microsoft“.",
    ],
    sources: [],
  };
}

export const ASK_SUGGESTIONS = [
  "Was ist ein PEG?",
  "Wie steht Alphabet da?",
  "Vergleich Microsoft und Amazon",
  "Warum ist der ROIC wichtig?",
  "Was gibt es Neues bei Nvidia?",
];
