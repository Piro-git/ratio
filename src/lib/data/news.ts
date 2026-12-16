// Demo news. In production these come from a licensed news feed, get tagged by
// Claude Haiku (ticker, sector, impact) and get a short "Einordnung" by Claude Sonnet.
// All items here are invented examples, clearly labelled as such in the UI.

import type { SectorId } from "./specs";

export type Impact = "pos" | "neg" | "mixed";
export type NewsTag = "Earnings" | "Produkt" | "KI" | "Regulierung" | "Makro" | "Analysten" | "Kapital" | "Management";

export interface NewsItem {
  id: string;
  tickers: string[];
  sector: SectorId | "makro";
  title: string;
  summary: string;
  why: string; // Einordnung: warum ist das relevant?
  impact: Impact;
  tag: NewsTag;
  hoursAgo: number;
  /** How this relates to the default investment thesis of the first ticker, if at all. */
  thesis?: { kpi: string; relation: "stützt" | "belastet" };
  source: string;
}

const SRC = "Ratio Demo-Meldung";

export const NEWS: NewsItem[] = [
  {
    id: "n1", tickers: ["GOOGL"], sector: "internet", tag: "KI", impact: "pos", hoursAgo: 2,
    title: "Alphabet stellt neue Gemini-Generation für Unternehmen vor",
    summary: "Die neue Modellreihe soll Agenten für Google Workspace und Google Cloud deutlich günstiger machen. Erste Großkunden testen sie bereits.",
    why: "Günstigere Agenten machen Google Cloud attraktiver. Mehr Cloud-Kunden sind der wichtigste Wachstumstreiber neben der Suche.",
    thesis: { kpi: "Google Cloud weiterhin außergewöhnlich hohes Wachstum", relation: "stützt" }, source: SRC,
  },
  {
    id: "n2", tickers: ["NVDA", "AMD", "AVGO"], sector: "halbleiter", tag: "KI", impact: "pos", hoursAgo: 4,
    title: "Hyperscaler bestätigen höhere Investitionen in Rechenzentren für 2027",
    summary: "Mehrere große Cloud-Anbieter haben ihre Investitionspläne für das kommende Jahr erneut angehoben.",
    why: "Die Investitionen der Hyperscaler sind der Umsatz der Chip-Hersteller. Steigen sie weiter, ist die Nachfrage nach GPUs und Netzwerkchips abgesichert.",
    source: SRC,
  },
  {
    id: "n3", tickers: ["MSFT"], sector: "software", tag: "Produkt", impact: "mixed", hoursAgo: 6,
    title: "Microsoft hebt Preise für Copilot-Pakete an",
    summary: "Ab Februar steigen die Preise für die KI-Zusatzpakete in Microsoft 365. Gleichzeitig kommen neue Funktionen hinzu.",
    why: "Höhere Preise steigern den Umsatz pro Nutzer, könnten aber die Verbreitung bremsen. Entscheidend ist, ob Kunden die Pakete behalten.",
    source: SRC,
  },
  {
    id: "n4", tickers: ["GOOGL"], sector: "internet", tag: "Regulierung", impact: "neg", hoursAgo: 9,
    title: "EU-Kommission prüft Werbegeschäft von Alphabet erneut",
    summary: "Die Behörde hat ein weiteres Verfahren zum Werbetechnologie-Geschäft eingeleitet. Eine Entscheidung wird nicht vor Ende 2027 erwartet.",
    why: "Regulierung ist das größte Einzelrisiko für das Werbegeschäft. Kurzfristig ändert sich nichts an den Zahlen, langfristig könnte eine Aufspaltung drohen.",
    source: SRC,
  },
  {
    id: "n5", tickers: ["AMZN"], sector: "internet", tag: "Kapital", impact: "mixed", hoursAgo: 12,
    title: "Amazon plant Rekordinvestitionen in AWS-Rechenzentren",
    summary: "Das Unternehmen kündigt an, die Investitionen 2027 nochmals deutlich zu erhöhen, vor allem für KI-Kapazitäten.",
    why: "Mehr Investitionen bedeuten kurzfristig weniger Free Cashflow. Sie zahlen sich nur aus, wenn AWS die Kapazität auch auslastet.",
    source: SRC,
  },
  {
    id: "n6", tickers: ["AAPL"], sector: "hardware", tag: "Produkt", impact: "pos", hoursAgo: 15,
    title: "Apple: Services-Umsatz wächst schneller als erwartet",
    summary: "Laut Branchendaten wachsen App Store und Abodienste im vierten Quartal zweistellig.",
    why: "Services haben eine deutlich höhere Marge als Hardware. Je größer ihr Anteil, desto stabiler und profitabler wird Apple.",
    source: SRC,
  },
  {
    id: "n7", tickers: [], sector: "makro", tag: "Makro", impact: "mixed", hoursAgo: 18,
    title: "US-Notenbank signalisiert vorsichtige Zinssenkungen",
    summary: "Die Fed lässt den Leitzins unverändert, deutet für 2027 aber zwei Senkungen an.",
    why: "Niedrigere Zinsen senken den Diskontierungssatz. Davon profitieren besonders Wachstumsaktien, deren Gewinne weit in der Zukunft liegen.",
    source: SRC,
  },
  {
    id: "n8", tickers: ["META"], sector: "internet", tag: "KI", impact: "pos", hoursAgo: 22,
    title: "Meta: KI-Empfehlungen steigern Werbeeinnahmen pro Nutzer",
    summary: "Neue KI-Modelle für die Anzeigenauslieferung erhöhen laut Unternehmen die Klickraten deutlich.",
    why: "Bessere Empfehlungen bedeuten höhere Werbepreise, ohne dass mehr Nutzer nötig sind. Das stützt die Marge.",
    source: SRC,
  },
  {
    id: "n9", tickers: ["NVDA"], sector: "halbleiter", tag: "Regulierung", impact: "neg", hoursAgo: 26,
    title: "Neue Exportauflagen für KI-Chips im Gespräch",
    summary: "Die US-Regierung prüft strengere Regeln für den Export von Hochleistungschips in weitere Länder.",
    why: "Exportbeschränkungen können einen Teil des Umsatzes kosten. Bisher hat Nvidia ausgefallene Regionen durch Nachfrage anderswo ausgeglichen.",
    source: SRC,
  },
  {
    id: "n10", tickers: ["GOOGL"], sector: "internet", tag: "Analysten", impact: "pos", hoursAgo: 30,
    title: "Analysten erhöhen Gewinnschätzungen für Alphabet",
    summary: "Der Konsens für den Gewinn je Aktie im Geschäftsjahr 2027 steigt um rund 3 %.",
    why: "Steigende Schätzungen erhöhen den fairen Wert im Bewertungslabor. Ob die Aktie günstiger wird, hängt davon ab, wie stark der Kurs mitzieht.",
    thesis: { kpi: "Gesamtumsatz Q4 > ca. 130 Mrd $", relation: "stützt" }, source: SRC,
  },
  {
    id: "n11", tickers: ["ORCL"], sector: "software", tag: "Kapital", impact: "neg", hoursAgo: 34,
    title: "Oracle nimmt weitere Schulden für Rechenzentren auf",
    summary: "Der Konzern platziert eine neue Anleihe, um den Ausbau der Cloud-Kapazitäten zu finanzieren.",
    why: "Der Free Cashflow ist bereits negativ. Mehr Schulden erhöhen das Risiko, falls sich die Aufträge langsamer in Umsatz verwandeln.",
    source: SRC,
  },
  {
    id: "n12", tickers: ["V"], sector: "finanzen", tag: "Earnings", impact: "pos", hoursAgo: 40,
    title: "Visa: Zahlungsvolumen über Erwartungen",
    summary: "Die grenzüberschreitenden Zahlungen wachsen im Weihnachtsgeschäft kräftig.",
    why: "Visa verdient an jeder Transaktion mit. Mehr Volumen fließt fast vollständig in den Gewinn, weil das Netzwerk kaum Zusatzkosten hat.",
    source: SRC,
  },
  {
    id: "n13", tickers: ["CRM"], sector: "software", tag: "Management", impact: "mixed", hoursAgo: 46,
    title: "Salesforce strukturiert Vertrieb um",
    summary: "Der Konzern bündelt seine KI-Agenten in einem neuen Geschäftsbereich und baut Stellen im klassischen Vertrieb ab.",
    why: "Kurzfristig sinken die Kosten. Ob die Agenten neues Wachstum bringen, zeigt sich erst in den kommenden Quartalen.",
    source: SRC,
  },
  {
    id: "n14", tickers: ["GOOGL"], sector: "internet", tag: "Produkt", impact: "pos", hoursAgo: 52,
    title: "Google-Suche: KI-Antworten bringen mehr Suchanfragen",
    summary: "Nutzer stellen laut Google seit Einführung der KI-Antworten mehr und längere Suchanfragen.",
    why: "Die Sorge war, dass KI die Suche verdrängt. Mehr Anfragen sprechen eher für eine Wiederbeschleunigung des Suchgeschäfts.",
    thesis: { kpi: "Search-Wachstum Wiederbeschleunigung > 12 %", relation: "stützt" }, source: SRC,
  },
  {
    id: "n15", tickers: ["KO"], sector: "konsum", tag: "Earnings", impact: "mixed", hoursAgo: 60,
    title: "Coca-Cola hebt Preise in mehreren Märkten an",
    summary: "Höhere Preise gleichen leicht sinkende Absatzmengen aus.",
    why: "Preissetzungsmacht zeigt einen starken Burggraben. Sinkende Mengen über mehrere Quartale wären aber ein Warnsignal.",
    source: SRC,
  },
  {
    id: "n16", tickers: ["AMD"], sector: "halbleiter", tag: "Produkt", impact: "pos", hoursAgo: 70,
    title: "AMD gewinnt neuen Großkunden für KI-Beschleuniger",
    summary: "Ein großer Cloud-Anbieter will die neuen KI-Chips von AMD in seinen Rechenzentren einsetzen.",
    why: "Jeder große Kunde macht AMD unabhängiger von der Frage, ob es zu Nvidia aufschließen kann.",
    source: SRC,
  },
  {
    id: "n17", tickers: ["MSFT", "AMZN", "GOOGL"], sector: "software", tag: "KI", impact: "mixed", hoursAgo: 80,
    title: "Studie: Cloud-Marktanteile verschieben sich weiter",
    summary: "Google Cloud gewinnt Marktanteile, AWS verliert leicht, Azure bleibt stabil.",
    why: "Marktanteile zeigen, wer im wichtigsten Wachstumsmarkt vorne liegt. Im Sektor-Radar siehst du die Entwicklung als Diagramm.",
    source: SRC,
  },
  {
    id: "n18", tickers: ["AVGO"], sector: "halbleiter", tag: "Earnings", impact: "pos", hoursAgo: 96,
    title: "Broadcom: Umsatz mit eigenen KI-Chips verdoppelt",
    summary: "Die maßgeschneiderten Chips für Cloud-Anbieter wachsen schneller als das übrige Geschäft.",
    why: "Eigene Chips der Hyperscaler sind eine Alternative zu Nvidia. Broadcom profitiert, egal welcher Anbieter gewinnt.",
    source: SRC,
  },
];

export function newsFor(ticker: string): NewsItem[] {
  return NEWS.filter((n) => n.tickers.includes(ticker));
}

export const IMPACT_LABEL: Record<Impact, string> = { pos: "Positiv", neg: "Negativ", mixed: "Gemischt" };
