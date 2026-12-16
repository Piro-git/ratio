// Lernpfad "Aktien verstehen in 9 Schritten". Each lesson: short text, one formula,
// a worked example, a simulator and one quiz question. Built from the founder's notes.

export type SimulatorId =
  | "buyback"
  | "margins"
  | "peg"
  | "ev"
  | "fcf"
  | "roic"
  | "timevalue"
  | "dcf"
  | "compounding";

export interface Lesson {
  slug: string;
  step: number;
  title: string;
  question: string; // which of the five questions it answers
  minutes: number;
  plus?: boolean;
  summary: string;
  body: string[];
  formula: string;
  example: string;
  watch: string[];
  simulator: SimulatorId;
  quiz: { q: string; options: string[]; correct: number; explain: string };
}

export const FIVE_QUESTIONS = [
  { id: "wachstum", q: "Wächst das Unternehmen?", metric: "Umsatzwachstum" },
  { id: "profitabel", q: "Verdient es Geld?", metric: "EBIT-Marge" },
  { id: "cash", q: "Bleibt echtes Geld übrig?", metric: "Free Cashflow" },
  { id: "kapital", q: "Nutzt es sein Kapital gut?", metric: "ROIC vs. WACC" },
  { id: "preis", q: "Ist der Preis angemessen?", metric: "KGV, PEG, fairer Wert" },
] as const;

export const LESSONS: Lesson[] = [
  {
    slug: "eps-rueckkaeufe", step: 1, title: "Gewinn je Aktie und Rückkäufe", question: "Verdient es Geld?", minutes: 4,
    summary: "Warum der Gewinn je Aktie steigen kann, ohne dass das Unternehmen mehr verdient.",
    body: [
      "Der Gewinn je Aktie (EPS) teilt den Nettogewinn auf alle Aktien auf. Er ist die Brücke zwischen dem Unternehmen und deiner einzelnen Aktie.",
      "Kauft ein Unternehmen eigene Aktien zurück, gibt es weniger Aktien. Der gleiche Gewinn verteilt sich auf weniger Anteile, der EPS steigt.",
      "Das ist nicht schlecht: Rückkäufe sind eine Form der Ausschüttung. Du solltest aber wissen, ob der EPS durch echtes Wachstum oder durch Rückkäufe steigt.",
    ],
    formula: "EPS = Nettogewinn ÷ Anzahl Aktien",
    example: "1 Mrd. € Gewinn auf 100 Mio. Aktien ergibt 10 € EPS. Sinkt die Aktienzahl durch Rückkäufe auf 65 Mio., steigt der EPS auf 15,38 €, also um 53,8 %, ohne einen Euro mehr Gewinn.",
    watch: ["Vergleiche das Wachstum von Nettogewinn und EPS.", "Rückkäufe auf Pump (mit Schulden) erhöhen das Risiko."],
    simulator: "buyback",
    quiz: {
      q: "Der Nettogewinn bleibt gleich, die Aktienzahl sinkt um 10 %. Was passiert mit dem EPS?",
      options: ["Er sinkt um 10 %", "Er bleibt gleich", "Er steigt um rund 11 %", "Er steigt um genau 10 %"],
      correct: 2,
      explain: "1 ÷ 0,9 = 1,111. Weniger Aktien bedeuten mehr Gewinn pro Aktie, hier rund 11,1 %.",
    },
  },
  {
    slug: "ebit-ebitda", step: 2, title: "EBIT, EBITDA und Margen", question: "Verdient es Geld?", minutes: 5,
    summary: "Welche Gewinngröße was zeigt und warum Margen mehr sagen als absolute Zahlen.",
    body: [
      "EBIT ist der operative Gewinn: Umsatz minus alle Kosten des Geschäfts, aber vor Zinsen und Steuern. So lassen sich Firmen mit unterschiedlicher Finanzierung vergleichen.",
      "EBITDA rechnet zusätzlich die Abschreibungen heraus. Es nähert sich dem operativen Cashflow an und ist bei Übernahmen beliebt.",
      "Die Marge setzt den Gewinn ins Verhältnis zum Umsatz. Eine hohe Marge zeigt Preissetzungsmacht.",
    ],
    formula: "EBITDA = EBIT + Abschreibungen  ·  Marge = Gewinn ÷ Umsatz",
    example: "Umsatz 100, EBITDA 30, EBIT 20: Die EBITDA-Marge beträgt 30 %, die EBIT-Marge 20 %. Die 10 Punkte Unterschied sind Abschreibungen auf Maschinen, Server und Software.",
    watch: ["Abschreibungen sind echte Kosten: Server müssen ersetzt werden.", "Bei kapitalintensiven Firmen ist EBITDA geschönt."],
    simulator: "margins",
    quiz: {
      q: "Zwei Firmen haben dieselbe EBITDA-Marge. Firma A hat viel höhere Abschreibungen. Welche ist profitabler?",
      options: ["Firma A", "Firma B", "Beide gleich", "Lässt sich nicht sagen"],
      correct: 1,
      explain: "Höhere Abschreibungen senken den EBIT. Firma B behält mehr vom Umsatz als operativen Gewinn.",
    },
  },
  {
    slug: "kgv-peg", step: 3, title: "KGV und PEG", question: "Ist der Preis angemessen?", minutes: 5,
    summary: "Was ein KGV aussagt und warum Wachstum dazugehört.",
    body: [
      "Das KGV zeigt, wie viele Jahresgewinne du für eine Aktie bezahlst. Ein KGV von 25 heißt: 25 Jahre aktueller Gewinn.",
      "Ein hohes KGV ist nicht automatisch teuer. Wächst der Gewinn schnell, wird das KGV auf heutigen Kurs schnell kleiner.",
      "Das PEG setzt das KGV ins Verhältnis zum Gewinnwachstum. So werden Wachstums- und Substanzwerte vergleichbar.",
    ],
    formula: "KGV = Kurs ÷ EPS  ·  PEG = KGV ÷ Wachstum in %",
    example: "Firma A: KGV 30 bei 40 % Wachstum ergibt PEG 0,75. Firma B: KGV 15 bei 8 % Wachstum ergibt PEG 1,88. Die scheinbar teure Firma A ist relativ zum Wachstum günstiger.",
    watch: ["Wachstumsschätzungen sind unsicher.", "Bei Verlusten oder Wachstum ≤ 0 ist das PEG nicht berechenbar."],
    simulator: "peg",
    quiz: {
      q: "KGV 20, erwartetes Gewinnwachstum 20 %. Wie hoch ist das PEG?",
      options: ["0,5", "1,0", "2,0", "20"],
      correct: 1,
      explain: "20 ÷ 20 = 1,0. Das gilt als fair bewertet.",
    },
  },
  {
    slug: "enterprise-value", step: 4, title: "Enterprise Value und EV/EBITDA", question: "Ist der Preis angemessen?", minutes: 5,
    summary: "Der echte Kaufpreis eines Unternehmens inklusive Schulden.",
    body: [
      "Die Marktkapitalisierung zeigt nur den Wert des Eigenkapitals. Wer das ganze Unternehmen kauft, übernimmt auch die Schulden und bekommt das Cash.",
      "Der Enterprise Value ist deshalb der fairere Preis. Teilt man ihn durch das EBITDA, erhält man ein Bewertungsmaß, das unabhängig von der Finanzierung ist.",
    ],
    formula: "EV = Marktkapitalisierung + Schulden − Cash",
    example: "Marktkapitalisierung 100, Schulden 30, Cash 10 ergibt einen EV von 120. Zwei Firmen mit 100 Börsenwert und 20 EBITDA: Die mit 20 Cash hat EV/EBITDA 4×, die mit 80 Schulden 9×.",
    watch: ["Leasing und Pensionen sind versteckte Schulden.", "Viel Cash kann im Ausland gebunden sein."],
    simulator: "ev",
    quiz: {
      q: "Börsenwert 50, Schulden 0, Cash 20. Wie hoch ist der EV?",
      options: ["70", "50", "30", "20"],
      correct: 2,
      explain: "50 + 0 − 20 = 30. Das Cash senkt den effektiven Kaufpreis.",
    },
  },
  {
    slug: "free-cashflow", step: 5, title: "Free Cashflow", question: "Bleibt echtes Geld übrig?", minutes: 4,
    summary: "Gewinn ist eine Meinung, Cash ist ein Fakt.",
    body: [
      "Der Gewinn enthält Schätzungen und Buchungsregeln. Der Free Cashflow zeigt, wie viel Geld tatsächlich übrig bleibt, nachdem das Unternehmen in sein Geschäft investiert hat.",
      "Aus dem Free Cashflow werden Dividenden, Aktienrückkäufe und Schuldenabbau bezahlt. Die FCF-Rendite vergleicht ihn mit dem Börsenwert.",
    ],
    formula: "FCF = Operativer Cashflow − Investitionen (Capex)",
    example: "Ein Unternehmen erwirtschaftet 150 operativen Cashflow und investiert 90 in Rechenzentren. Es bleiben 60 Free Cashflow. Bei 2.000 Börsenwert sind das 3 % FCF-Rendite.",
    watch: ["Hohe Investitionen drücken den FCF vorübergehend.", "Aktienbasierte Vergütung erhöht den FCF, verwässert aber die Aktionäre."],
    simulator: "fcf",
    quiz: {
      q: "Der Gewinn steigt seit Jahren, der Free Cashflow sinkt. Was solltest du prüfen?",
      options: ["Nichts, der Gewinn zählt", "Ob die Investitionen stark steigen", "Die Dividende", "Den Aktienkurs"],
      correct: 1,
      explain: "Steigende Investitionen (Capex) sind der häufigste Grund. Dann ist die Frage, ob sie sich künftig lohnen.",
    },
  },
  {
    slug: "roic-wacc", step: 6, title: "ROIC und WACC", question: "Nutzt es sein Kapital gut?", minutes: 6,
    summary: "Die Qualitätsfrage: Schafft das Unternehmen Wert?",
    body: [
      "Der ROIC zeigt, wie viel Gewinn ein Unternehmen auf das Kapital erwirtschaftet, das in ihm steckt. Er misst die Qualität des Geschäftsmodells und des Managements.",
      "Der WACC sind die Kapitalkosten: die Rendite, die Eigen- und Fremdkapitalgeber erwarten. Nur wenn der ROIC darüber liegt, entsteht Wert.",
      "Ein Unternehmen mit ROIC unter WACC vernichtet Wert, selbst wenn es Gewinne ausweist. Wachstum macht es dann sogar schlimmer.",
    ],
    formula: "ROIC = NOPAT ÷ investiertes Kapital  ·  Wert entsteht, wenn ROIC > WACC",
    example: "20 NOPAT auf 100 investiertes Kapital sind 20 % ROIC. Dieselben 20 auf 500 Kapital sind nur 4 %. Bei 70 % Eigenkapital zu 10 % und 30 % Fremdkapital zu 5 % (25 % Steuern) liegt der WACC bei 8,1 %.",
    watch: ["Sehr hohe ROIC-Werte entstehen auch durch kleines Eigenkapital nach Rückkäufen.", "Der WACC hängt stark von den Annahmen ab."],
    simulator: "roic",
    quiz: {
      q: "ROIC 6 %, WACC 9 %. Das Unternehmen wächst stark. Ist das gut?",
      options: ["Ja, Wachstum ist immer gut", "Nein, es vernichtet mit jedem Dollar Wert", "Egal", "Nur wenn die Marge steigt"],
      correct: 1,
      explain: "Jeder investierte Dollar bringt weniger, als er kostet. Mehr Wachstum heißt hier mehr Wertvernichtung.",
    },
  },
  {
    slug: "zeitwert", step: 7, title: "Der Zeitwert des Geldes", question: "Ist der Preis angemessen?", minutes: 4,
    summary: "Warum 100 € in zehn Jahren heute weniger wert sind.",
    body: [
      "Geld, das du heute hast, kannst du anlegen. Deshalb ist ein Euro heute mehr wert als ein Euro in der Zukunft.",
      "Um künftige Zahlungen mit heutigen vergleichen zu können, zinst man sie ab. Je höher der Zins und je länger die Zeit, desto weniger ist die Zahlung heute wert.",
    ],
    formula: "Barwert = Zahlung ÷ (1 + Zins)^Jahre",
    example: "100 € in 10 Jahren sind bei 10 % Zins heute nur 38,55 € wert. Deshalb reagieren Wachstumsaktien so stark auf Zinsänderungen.",
    watch: ["Kleine Zinsänderungen wirken über lange Zeiträume enorm."],
    simulator: "timevalue",
    quiz: {
      q: "Die Zinsen steigen. Was passiert mit dem Barwert weit entfernter Gewinne?",
      options: ["Er steigt", "Er sinkt", "Er bleibt gleich", "Er verdoppelt sich"],
      correct: 1,
      explain: "Ein höherer Diskontsatz macht künftige Zahlungen heute weniger wert, besonders weit entfernte.",
    },
  },
  {
    slug: "dcf", step: 8, title: "Das DCF-Modell", question: "Ist der Preis angemessen?", minutes: 7, plus: true,
    summary: "Der Wert eines Unternehmens ist die Summe seiner abgezinsten künftigen Cashflows.",
    body: [
      "Das DCF-Modell verbindet alles: Free Cashflow, Wachstum, Kapitalkosten und den Zeitwert des Geldes.",
      "Man schätzt die Free Cashflows der nächsten Jahre, zinst sie mit dem WACC ab und addiert einen Endwert für alle Jahre danach. Minus Nettoschulden, geteilt durch die Aktien, ergibt den Wert je Aktie.",
      "Der Endwert macht oft mehr als die Hälfte des Ergebnisses aus. Deshalb ist ein DCF vor allem ein Werkzeug, um Annahmen sichtbar zu machen.",
    ],
    formula: "Wert = Σ FCFₜ ÷ (1 + WACC)ᵗ + Endwert ÷ (1 + WACC)ⁿ",
    example: "Ein Unternehmen mit 100 Free Cashflow ohne Wachstum, 10 % WACC und 0 % ewigem Wachstum ist 1.000 wert. Bei 10 Aktien sind das 100 je Aktie.",
    watch: ["Der WACC muss über dem ewigen Wachstum liegen, sonst ergibt die Formel keinen Sinn.", "Garbage in, garbage out."],
    simulator: "dcf",
    quiz: {
      q: "Welcher Teil eines DCF ist meist am größten?",
      options: ["Das erste Jahr", "Der Endwert", "Die Nettoschulden", "Die Steuern"],
      correct: 1,
      explain: "Der Endwert fasst alle Jahre nach dem Prognosezeitraum zusammen und macht oft 60–80 % des Werts aus.",
    },
  },
  {
    slug: "compounding", step: 9, title: "Compounding: Wachstum aus Reinvestition", question: "Nutzt es sein Kapital gut?", minutes: 5, plus: true,
    summary: "Wie Reinvestitionsquote und Kapitalrendite das Wachstum bestimmen.",
    body: [
      "Ein Unternehmen kann nur so schnell wachsen, wie es Gewinne reinvestiert und mit diesen Investitionen Rendite erzielt.",
      "Wer 70 % seines Gewinns zu 26 % Rendite reinvestiert, wächst aus eigener Kraft um 18,2 % pro Jahr. Über fünf Jahre wird aus 100 so 230,7.",
    ],
    formula: "Wachstum = Reinvestitionsquote × Kapitalrendite",
    example: "70 % × 26 % = 18,2 % Wachstum. Aus 100 Mrd. $ werden nach 5 Jahren 230,7 Mrd. $.",
    watch: ["Hohe Renditen lassen sich selten unbegrenzt reinvestieren.", "Mit der Größe sinken meist die Chancen."],
    simulator: "compounding",
    quiz: {
      q: "Reinvestitionsquote 50 %, Kapitalrendite 20 %. Wie schnell wächst das Unternehmen?",
      options: ["5 %", "10 %", "20 %", "70 %"],
      correct: 1,
      explain: "50 % × 20 % = 10 % Wachstum pro Jahr.",
    },
  },
];

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
