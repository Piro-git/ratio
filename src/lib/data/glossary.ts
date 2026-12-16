// Info-Sheets: every number in the app has one. Short, plain German, with a formula,
// what a "good" value looks like and what to watch out for.

export interface GlossaryEntry {
  name: string;
  short: string;
  formula?: string;
  meaning: string;
  good?: string;
  watch?: string;
  lesson?: string; // slug of the matching lesson
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  eps: {
    name: "Gewinn je Aktie (EPS)",
    short: "Welcher Teil des Gewinns auf eine Aktie entfällt.",
    formula: "Nettogewinn ÷ Anzahl Aktien (verwässert)",
    meaning: "Der EPS verbindet den Gewinn des Unternehmens mit deiner einzelnen Aktie. Er steigt, wenn der Gewinn wächst oder wenn das Unternehmen eigene Aktien zurückkauft.",
    good: "Ein über Jahre stetig steigender EPS.",
    watch: "Steigt der EPS nur durch Rückkäufe, wächst das Geschäft selbst nicht.",
    lesson: "eps-rueckkaeufe",
  },
  kgv: {
    name: "KGV (Kurs-Gewinn-Verhältnis)",
    short: "Wie viele Jahresgewinne du für die Aktie bezahlst.",
    formula: "Aktienkurs ÷ Gewinn je Aktie",
    meaning: "Ein KGV von 25 heißt: Du zahlst das 25-Fache des aktuellen Jahresgewinns. Je höher, desto mehr Wachstum erwartet der Markt.",
    good: "Im Vergleich zum eigenen 5-Jahres-Schnitt und zu Konkurrenten einordnen, nie absolut.",
    watch: "Bei Verlusten oder einmaligen Sondereffekten ist das KGV nicht aussagekräftig.",
    lesson: "kgv-peg",
  },
  fwdKgv: {
    name: "Forward-KGV",
    short: "KGV auf Basis des erwarteten Gewinns im nächsten Geschäftsjahr.",
    formula: "Aktienkurs ÷ erwarteter Gewinn je Aktie",
    meaning: "Blickt nach vorn statt zurück. Liegt es deutlich unter dem normalen KGV, erwarten Analysten steigende Gewinne.",
    watch: "Basiert auf Schätzungen, die sich ändern können.",
    lesson: "kgv-peg",
  },
  peg: {
    name: "PEG-Ratio",
    short: "KGV im Verhältnis zum Gewinnwachstum.",
    formula: "KGV ÷ erwartetes Gewinnwachstum in %",
    meaning: "Ein hohes KGV kann gerechtfertigt sein, wenn der Gewinn schnell wächst. Das PEG setzt beides ins Verhältnis.",
    good: "Unter 1 gilt als günstig, um 1 als fair, über 2 als ambitioniert.",
    watch: "Nur so gut wie die Wachstumsschätzung. Bei Wachstum ≤ 0 nicht berechenbar.",
    lesson: "kgv-peg",
  },
  marketCap: {
    name: "Marktkapitalisierung",
    short: "Börsenwert aller Aktien zusammen.",
    formula: "Aktienkurs × Anzahl Aktien",
    meaning: "So viel kostet das gesamte Eigenkapital des Unternehmens an der Börse.",
  },
  ev: {
    name: "Enterprise Value (EV)",
    short: "Was das ganze Unternehmen inklusive Schulden kostet.",
    formula: "Marktkapitalisierung + Schulden − Cash",
    meaning: "Wer ein Unternehmen kauft, übernimmt auch die Schulden und bekommt das Cash. Der EV zeigt den echten Übernahmepreis.",
    lesson: "enterprise-value",
  },
  evEbitda: {
    name: "EV/EBITDA",
    short: "Unternehmenswert im Verhältnis zum operativen Gewinn.",
    formula: "Enterprise Value ÷ EBITDA",
    meaning: "Vergleichbarer als das KGV, weil Schulden, Steuern und Abschreibungen herausgerechnet sind.",
    good: "Branchenabhängig, typisch 8–20×. Immer mit Konkurrenten vergleichen.",
    watch: "Bei kapitalintensiven Firmen übertreibt EBITDA die Ertragskraft.",
    lesson: "enterprise-value",
  },
  ebit: {
    name: "EBIT",
    short: "Operativer Gewinn vor Zinsen und Steuern.",
    formula: "Umsatz − Kosten (inkl. Abschreibungen)",
    meaning: "Zeigt, was das Kerngeschäft verdient, unabhängig von Finanzierung und Steuerstandort.",
    lesson: "ebit-ebitda",
  },
  ebitda: {
    name: "EBITDA",
    short: "Operativer Gewinn vor Zinsen, Steuern und Abschreibungen.",
    formula: "EBIT + Abschreibungen",
    meaning: "Nähert sich dem operativen Cashflow an. Beliebt für Vergleiche über Länder und Branchen.",
    watch: "Abschreibungen sind echte Kosten: Maschinen und Server müssen ersetzt werden.",
    lesson: "ebit-ebitda",
  },
  ebitMargin: {
    name: "EBIT-Marge",
    short: "Wie viel vom Umsatz als operativer Gewinn hängen bleibt.",
    formula: "EBIT ÷ Umsatz",
    meaning: "Eine hohe Marge zeigt Preissetzungsmacht und effiziente Kosten.",
    good: "Über 20 % ist stark, über 30 % außergewöhnlich.",
    lesson: "ebit-ebitda",
  },
  revenueGrowth: {
    name: "Umsatzwachstum",
    short: "Um wie viel der Umsatz gegenüber dem Vorjahr gestiegen ist.",
    formula: "Umsatz (letzte 12 Monate) ÷ Umsatz (Vorjahreszeitraum) − 1",
    meaning: "Wachstum ist der Motor für steigende Gewinne. Ohne Wachstum bleibt nur Kostensenkung.",
    good: "Über 10 % für große Unternehmen ist stark.",
  },
  fcf: {
    name: "Free Cashflow",
    short: "Das Geld, das nach allen Investitionen übrig bleibt.",
    formula: "Operativer Cashflow − Investitionen (Capex)",
    meaning: "Aus dem Free Cashflow werden Dividenden, Rückkäufe und Schuldenabbau bezahlt. Er ist schwerer zu schönen als der Gewinn.",
    watch: "Hohe Investitionsphasen drücken den FCF vorübergehend. Frage: Lohnen sich die Investitionen?",
    lesson: "free-cashflow",
  },
  fcfYield: {
    name: "FCF-Rendite",
    short: "Free Cashflow im Verhältnis zum Börsenwert.",
    formula: "Free Cashflow ÷ Marktkapitalisierung",
    meaning: "Wie eine Verzinsung: So viel Cash erwirtschaftet das Unternehmen pro investiertem Euro Börsenwert.",
    good: "Über 4 % ist attraktiv, unter 2 % setzt starkes Wachstum voraus.",
    lesson: "free-cashflow",
  },
  roic: {
    name: "ROIC",
    short: "Rendite auf das investierte Kapital.",
    formula: "NOPAT ÷ (Eigenkapital + Schulden − Cash)",
    meaning: "Zeigt, wie gut das Management mit dem Geld der Investoren umgeht. Die vielleicht wichtigste Qualitätskennzahl.",
    good: "Deutlich über den Kapitalkosten (WACC). Über 15 % ist stark.",
    watch: "Sehr hohe Werte entstehen auch bei kleinem Eigenkapital, z. B. nach vielen Rückkäufen.",
    lesson: "roic-wacc",
  },
  wacc: {
    name: "WACC (Kapitalkosten)",
    short: "Die Mindestrendite, die Investoren erwarten.",
    formula: "EK-Anteil × EK-Kosten + FK-Anteil × FK-Kosten × (1 − Steuersatz)",
    meaning: "Liegt der ROIC über dem WACC, schafft das Unternehmen Wert. Darunter vernichtet es Wert, auch wenn es Gewinn macht.",
    lesson: "roic-wacc",
  },
  spread: {
    name: "ROIC − WACC",
    short: "Wertschaffung pro Jahr in Prozentpunkten.",
    meaning: "Positiv heißt: Jeder investierte Dollar verdient mehr, als er kostet. Je größer, desto mehr lohnt sich Wachstum.",
    lesson: "roic-wacc",
  },
  netDebt: {
    name: "Nettoverschuldung",
    short: "Schulden minus Cash.",
    formula: "Finanzschulden − liquide Mittel",
    meaning: "Negativ heißt: mehr Cash als Schulden (Netto-Cash).",
    good: "Unter dem 2-Fachen des EBITDA gilt als solide.",
  },
  beta: {
    name: "Beta",
    short: "Wie stark die Aktie im Vergleich zum Markt schwankt.",
    meaning: "Beta 1 schwankt wie der Markt, 1,5 um 50 % stärker. Fließt in die Eigenkapitalkosten ein.",
  },
  dividendYield: {
    name: "Dividendenrendite",
    short: "Jährliche Dividende im Verhältnis zum Kurs.",
    formula: "Dividende je Aktie ÷ Aktienkurs",
    meaning: "Laufender Ertrag. Viele Wachstumsfirmen schütten wenig aus und kaufen stattdessen Aktien zurück.",
  },
  fairValue: {
    name: "Fairer Wert (Multiple)",
    short: "Was die Aktie bei deinen Annahmen wert wäre.",
    formula: "Erwarteter Gewinn je Aktie × angemessenes KGV",
    meaning: "Die einfachste Bewertung: Was ist ein Jahresgewinn wert und wie hoch wird er sein? Ergebnis deiner Annahmen, keine Prognose.",
    watch: "Kleine Änderungen am KGV verändern das Ergebnis stark. Probiere deshalb die Matrix aus.",
    lesson: "kgv-peg",
  },
  weightedTarget: {
    name: "Gewichtetes Kursziel",
    short: "Mittelwert der Szenarien, gewichtet nach Wahrscheinlichkeit.",
    formula: "Σ (Szenario-Mitte × Wahrscheinlichkeit)",
    meaning: "Zwingt dich, auch an den schlechten Fall zu denken. Wahrscheinlichkeiten müssen sich auf 100 % summieren.",
  },
  reverse: {
    name: "Reverse-Bewertung",
    short: "Welches Wachstum der aktuelle Kurs bereits einpreist.",
    meaning: "Statt zu fragen, was die Aktie wert ist, fragt man: Was muss passieren, damit der heutige Kurs fair ist? Ist das realistisch?",
    lesson: "dcf",
  },
};
