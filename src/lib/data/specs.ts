// Demo universe. Figures are illustrative approximations, NOT current market data.
// They only exist so the prototype behaves like the real product; the data layer in
// ./companies.ts is the seam where a licensed data provider plugs in later.
// Amounts in billions of USD, ratios as fractions.

export type SectorId = "internet" | "software" | "halbleiter" | "hardware" | "finanzen" | "konsum";

export interface CompanySpec {
  ticker: string;
  name: string;
  sector: SectorId;
  industry: string;
  description: string;
  price: number;
  change1d: number; // fraction
  shares: number; // bn, diluted
  revenue: number; // last fiscal year
  growthNow: number; // current revenue growth y/y
  revenueCagr: number; // older history
  ebitMarginStart: number;
  ebitMarginEnd: number;
  netToEbit: number; // net income ÷ EBIT
  daPct: number; // depreciation & amortization ÷ revenue
  capexStart: number;
  capexEnd: number;
  ocfMargin: number;
  cash: number;
  debt: number;
  equity: number;
  tax: number;
  beta: number;
  fwdEps: number; // consensus next fiscal year
  epsGrowth: number; // expected annual EPS growth
  peMedian5y: number;
  dividendYield: number;
  buyback: number; // yearly change in share count (positive = fewer shares)
  ret5y: number; // price CAGR over 5 years
  vol: number; // annual volatility
  nextEarnings: string;
  fiscalYearEnd: string;
}

export const SPECS: CompanySpec[] = [
  {
    ticker: "GOOGL", name: "Alphabet", sector: "internet", industry: "Suche, Werbung, Cloud",
    description: "Mutterkonzern von Google. Verdient vor allem mit Suchmaschinen- und YouTube-Werbung, wächst zusätzlich mit Google Cloud und eigenen KI-Chips (TPU).",
    price: 282.5, change1d: 0.012, shares: 12.1, revenue: 400, growthNow: 0.14, revenueCagr: 0.17,
    ebitMarginStart: 0.23, ebitMarginEnd: 0.34, netToEbit: 1.0, daPct: 0.05, capexStart: 0.1, capexEnd: 0.22,
    ocfMargin: 0.38, cash: 95, debt: 30, equity: 380, tax: 0.16, beta: 1.05, fwdEps: 15.5, epsGrowth: 0.15,
    peMedian5y: 23, dividendYield: 0.003, buyback: 0.02, ret5y: 0.14, vol: 0.28, nextEarnings: "2027-02-03", fiscalYearEnd: "Dezember",
  },
  {
    ticker: "MSFT", name: "Microsoft", sector: "software", industry: "Software, Cloud (Azure)",
    description: "Größter Softwarekonzern der Welt. Office, Windows und die Cloud-Plattform Azure bilden das Fundament, KI-Dienste werden über bestehende Unternehmenskunden verkauft.",
    price: 480, change1d: -0.004, shares: 7.43, revenue: 282, growthNow: 0.15, revenueCagr: 0.13,
    ebitMarginStart: 0.3, ebitMarginEnd: 0.45, netToEbit: 0.8, daPct: 0.08, capexStart: 0.07, capexEnd: 0.24,
    ocfMargin: 0.48, cash: 80, debt: 45, equity: 360, tax: 0.18, beta: 0.95, fwdEps: 17.5, epsGrowth: 0.13,
    peMedian5y: 32, dividendYield: 0.007, buyback: 0.005, ret5y: 0.08, vol: 0.24, nextEarnings: "2027-01-27", fiscalYearEnd: "Juni",
  },
  {
    ticker: "AMZN", name: "Amazon", sector: "internet", industry: "E-Commerce, Cloud (AWS)",
    description: "Weltgrößter Onlinehändler und mit AWS Marktführer bei Cloud-Infrastruktur. Der Großteil des operativen Gewinns stammt aus AWS und Werbung.",
    price: 230, change1d: 0.008, shares: 10.7, revenue: 700, growthNow: 0.11, revenueCagr: 0.2,
    ebitMarginStart: 0.03, ebitMarginEnd: 0.115, netToEbit: 0.85, daPct: 0.09, capexStart: 0.08, capexEnd: 0.17,
    ocfMargin: 0.19, cash: 90, debt: 60, equity: 320, tax: 0.17, beta: 1.15, fwdEps: 7.6, epsGrowth: 0.18,
    peMedian5y: 45, dividendYield: 0, buyback: -0.01, ret5y: 0.08, vol: 0.32, nextEarnings: "2027-02-04", fiscalYearEnd: "Dezember",
  },
  {
    ticker: "NVDA", name: "Nvidia", sector: "halbleiter", industry: "GPUs, KI-Rechenzentren",
    description: "Entwickelt Grafikprozessoren und komplette KI-Rechenzentrumssysteme. Die Software-Plattform CUDA bindet Entwickler an die eigene Hardware.",
    price: 185, change1d: 0.021, shares: 24.3, revenue: 210, growthNow: 0.45, revenueCagr: 0.48,
    ebitMarginStart: 0.25, ebitMarginEnd: 0.62, netToEbit: 0.88, daPct: 0.015, capexStart: 0.05, capexEnd: 0.025,
    ocfMargin: 0.52, cash: 60, debt: 9, equity: 160, tax: 0.15, beta: 1.7, fwdEps: 6.6, epsGrowth: 0.3,
    peMedian5y: 48, dividendYield: 0.0002, buyback: 0.005, ret5y: 0.44, vol: 0.5, nextEarnings: "2027-02-24", fiscalYearEnd: "Januar",
  },
  {
    ticker: "AAPL", name: "Apple", sector: "hardware", industry: "iPhone, Mac, Services",
    description: "Verkauft iPhone, Mac, iPad und Wearables und verdient zunehmend an margenstarken Services wie App Store, iCloud und Zahlungsdiensten.",
    price: 270, change1d: 0.003, shares: 14.8, revenue: 420, growthNow: 0.07, revenueCagr: 0.065,
    ebitMarginStart: 0.27, ebitMarginEnd: 0.32, netToEbit: 0.82, daPct: 0.028, capexStart: 0.05, capexEnd: 0.03,
    ocfMargin: 0.29, cash: 60, debt: 95, equity: 70, tax: 0.16, beta: 1.1, fwdEps: 8.3, epsGrowth: 0.09,
    peMedian5y: 29, dividendYield: 0.004, buyback: 0.035, ret5y: 0.09, vol: 0.26, nextEarnings: "2027-01-28", fiscalYearEnd: "September",
  },
  {
    ticker: "META", name: "Meta Platforms", sector: "internet", industry: "Soziale Netzwerke, Werbung",
    description: "Betreibt Facebook, Instagram und WhatsApp. Finanziert mit dem Werbegeschäft hohe Investitionen in KI-Infrastruktur und eigene Modelle.",
    price: 640, change1d: -0.011, shares: 2.52, revenue: 200, growthNow: 0.19, revenueCagr: 0.21,
    ebitMarginStart: 0.42, ebitMarginEnd: 0.41, netToEbit: 0.87, daPct: 0.09, capexStart: 0.15, capexEnd: 0.36,
    ocfMargin: 0.52, cash: 50, debt: 30, equity: 220, tax: 0.12, beta: 1.25, fwdEps: 31, epsGrowth: 0.12,
    peMedian5y: 24, dividendYield: 0.003, buyback: 0.02, ret5y: 0.14, vol: 0.4, nextEarnings: "2027-01-28", fiscalYearEnd: "Dezember",
  },
  {
    ticker: "AMD", name: "AMD", sector: "halbleiter", industry: "CPUs, GPUs, KI-Beschleuniger",
    description: "Zweiter großer Anbieter von x86-Prozessoren und Herausforderer bei KI-Beschleunigern. Nach Übernahmen viele Abschreibungen auf immaterielle Werte.",
    price: 210, change1d: 0.034, shares: 1.62, revenue: 34, growthNow: 0.32, revenueCagr: 0.25,
    ebitMarginStart: -0.03, ebitMarginEnd: 0.12, netToEbit: 1.0, daPct: 0.08, capexStart: 0.03, capexEnd: 0.025,
    ocfMargin: 0.2, cash: 6, debt: 2.5, equity: 60, tax: 0.1, beta: 1.8, fwdEps: 5.4, epsGrowth: 0.35,
    peMedian5y: 45, dividendYield: 0, buyback: -0.06, ret5y: 0.07, vol: 0.5, nextEarnings: "2027-02-02", fiscalYearEnd: "Dezember",
  },
  {
    ticker: "AVGO", name: "Broadcom", sector: "halbleiter", industry: "Netzwerkchips, Infrastruktur-Software",
    description: "Liefert Netzwerk- und maßgeschneiderte KI-Chips für Hyperscaler und verdient zusätzlich mit Infrastruktur-Software nach der VMware-Übernahme.",
    price: 340, change1d: 0.015, shares: 4.75, revenue: 64, growthNow: 0.24, revenueCagr: 0.18,
    ebitMarginStart: 0.1, ebitMarginEnd: 0.38, netToEbit: 0.9, daPct: 0.12, capexStart: 0.01, capexEnd: 0.01,
    ocfMargin: 0.43, cash: 10, debt: 65, equity: 75, tax: 0.1, beta: 1.3, fwdEps: 6, epsGrowth: 0.25,
    peMedian5y: 35, dividendYield: 0.008, buyback: -0.03, ret5y: 0.45, vol: 0.42, nextEarnings: "2027-03-11", fiscalYearEnd: "Oktober",
  },
  {
    ticker: "ORCL", name: "Oracle", sector: "software", industry: "Datenbanken, Cloud-Infrastruktur",
    description: "Datenbank- und Unternehmenssoftware, baut massiv Rechenzentren für KI-Kunden. Die Investitionen werden zu einem großen Teil mit Schulden finanziert.",
    price: 190, change1d: -0.023, shares: 2.85, revenue: 62, growthNow: 0.17, revenueCagr: 0.055,
    ebitMarginStart: 0.34, ebitMarginEnd: 0.31, netToEbit: 0.72, daPct: 0.1, capexStart: 0.04, capexEnd: 0.38,
    ocfMargin: 0.33, cash: 15, debt: 110, equity: 25, tax: 0.15, beta: 1.1, fwdEps: 6.4, epsGrowth: 0.18,
    peMedian5y: 28, dividendYield: 0.01, buyback: 0.03, ret5y: 0.2, vol: 0.38, nextEarnings: "2027-03-10", fiscalYearEnd: "Mai",
  },
  {
    ticker: "CRM", name: "Salesforce", sector: "software", industry: "CRM-Software, KI-Agenten",
    description: "Marktführer für Kundenmanagement-Software. Setzt auf KI-Agenten, die Vertriebs- und Serviceaufgaben automatisieren.",
    price: 250, change1d: 0.006, shares: 0.96, revenue: 41, growthNow: 0.09, revenueCagr: 0.19,
    ebitMarginStart: 0.02, ebitMarginEnd: 0.2, netToEbit: 0.8, daPct: 0.09, capexStart: 0.03, capexEnd: 0.02,
    ocfMargin: 0.32, cash: 15, debt: 8.5, equity: 61, tax: 0.2, beta: 1.2, fwdEps: 8, epsGrowth: 0.14,
    peMedian5y: 38, dividendYield: 0.006, buyback: -0.02, ret5y: 0.01, vol: 0.33, nextEarnings: "2027-02-25", fiscalYearEnd: "Januar",
  },
  {
    ticker: "V", name: "Visa", sector: "finanzen", industry: "Zahlungsnetzwerk",
    description: "Betreibt das größte Kartenzahlungsnetzwerk. Verdient an jeder Transaktion, ohne selbst Kreditrisiken zu tragen, und braucht dafür kaum Kapital.",
    price: 345, change1d: 0.002, shares: 1.95, revenue: 40, growthNow: 0.1, revenueCagr: 0.1,
    ebitMarginStart: 0.62, ebitMarginEnd: 0.67, netToEbit: 0.78, daPct: 0.03, capexStart: 0.04, capexEnd: 0.04,
    ocfMargin: 0.55, cash: 17, debt: 21, equity: 38, tax: 0.19, beta: 0.95, fwdEps: 12.6, epsGrowth: 0.12,
    peMedian5y: 30, dividendYield: 0.007, buyback: 0.02, ret5y: 0.1, vol: 0.2, nextEarnings: "2027-01-28", fiscalYearEnd: "September",
  },
  {
    ticker: "KO", name: "Coca-Cola", sector: "konsum", industry: "Getränke",
    description: "Weltgrößter Getränkekonzern mit starken Marken. Wächst langsam, zahlt seit Jahrzehnten steigende Dividenden und hat hohe Preissetzungsmacht.",
    price: 70, change1d: -0.003, shares: 4.3, revenue: 48, growthNow: 0.05, revenueCagr: 0.02,
    ebitMarginStart: 0.27, ebitMarginEnd: 0.29, netToEbit: 0.79, daPct: 0.025, capexStart: 0.04, capexEnd: 0.04,
    ocfMargin: 0.24, cash: 12, debt: 45, equity: 28, tax: 0.2, beta: 0.6, fwdEps: 3, epsGrowth: 0.06,
    peMedian5y: 25, dividendYield: 0.029, buyback: 0.002, ret5y: 0.05, vol: 0.16, nextEarnings: "2027-02-10", fiscalYearEnd: "Dezember",
  },
];

export const SECTORS: Record<SectorId, { name: string; blurb: string }> = {
  internet: { name: "Internet & Plattformen", blurb: "Werbung, E-Commerce und Cloud mit Milliarden Nutzern" },
  software: { name: "Software & Cloud", blurb: "Kapitalleichte Abo-Modelle und Cloud-Infrastruktur" },
  halbleiter: { name: "Halbleiter", blurb: "Chips für KI-Rechenzentren, Netzwerke und Computer" },
  hardware: { name: "Hardware & Geräte", blurb: "Smartphones, Computer und Services darauf" },
  finanzen: { name: "Zahlungsverkehr", blurb: "Netzwerke, die an jeder Transaktion verdienen" },
  konsum: { name: "Basiskonsum", blurb: "Marken des täglichen Bedarfs, stabile Nachfrage" },
};

export interface Theme {
  id: string;
  name: string;
  blurb: string;
  tickers: string[];
}

export const THEMES: Theme[] = [
  { id: "ki-infrastruktur", name: "KI-Infrastruktur", blurb: "Wer an den Investitionen in Rechenzentren verdient", tickers: ["NVDA", "AVGO", "AMD", "MSFT", "GOOGL", "AMZN", "ORCL", "META"] },
  { id: "hyperscaler", name: "Cloud-Hyperscaler", blurb: "Die großen Anbieter von Cloud-Infrastruktur", tickers: ["AMZN", "MSFT", "GOOGL", "ORCL"] },
  { id: "kapitalleicht", name: "Kapitalleichte Qualität", blurb: "Hohe Kapitalrendite bei wenig gebundenem Kapital", tickers: ["V", "MSFT", "NVDA", "META", "GOOGL", "AAPL"] },
  { id: "dividende", name: "Dividenden-Qualität", blurb: "Verlässliche, wachsende Ausschüttungen", tickers: ["KO", "V", "MSFT", "AAPL", "AVGO"] },
];

/** Market share of global cloud infrastructure, Q3 2026, from the founder's research (Synergy Research Group, CRN). */
export const CLOUD_SHARE = {
  period: "Q3 2026",
  source: "Synergy Research Group, CRN (laut eigener Recherche)",
  rows: [
    { name: "Amazon AWS", ticker: "AMZN", share: 0.26, prev: 0.29 },
    { name: "Microsoft Azure", ticker: "MSFT", share: 0.19, prev: null },
    { name: "Google Cloud", ticker: "GOOGL", share: 0.16, prev: 0.13 },
    { name: "Andere Anbieter", ticker: null, share: 0.39, prev: null },
  ],
};

export const MARKET = [
  { name: "S&P 500", value: 6912, change: 0.004 },
  { name: "Nasdaq 100", value: 25410, change: 0.007 },
  { name: "DAX", value: 24780, change: -0.002 },
  { name: "US-Rendite 10 J.", value: 4.32, change: 0.0006, unit: "%" },
];
