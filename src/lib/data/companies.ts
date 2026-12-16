// Data layer. Today it derives a deterministic demo data set from ./specs.ts.
// Later this module is the only place that talks to the licensed data provider
// (prices, fundamentals, consensus) — the UI only depends on the types below.

import * as M from "../engine/metrics";
import { DEMO_TODAY, parseDay } from "../format";
import { SECTORS, SPECS, type CompanySpec } from "./specs";

export interface Period {
  label: string;
  revenue: number;
  ebit: number;
  ebitda: number;
  da: number;
  netIncome: number;
  eps: number;
  shares: number;
  ocf: number;
  capex: number;
  fcf: number;
}

export interface PricePoint {
  d: string;
  p: number;
}

export interface Metrics {
  marketCap: number;
  ev: number;
  epsTtm: number;
  pe: number | null;
  fwdPe: number | null;
  peg: number | null;
  revenueGrowth: number;
  ebitMargin: number | null;
  ebitdaMargin: number | null;
  netMargin: number | null;
  fcfMargin: number | null;
  evEbitda: number | null;
  fcfYield: number | null;
  nopat: number;
  investedCapital: number;
  roic: number | null;
  costOfEquity: number;
  wacc: number;
  spread: number | null;
  netDebt: number;
  netDebtToEbitda: number | null;
  fairValue: number;
  fairUpside: number;
  ret1y: number;
  ret5y: number;
}

export interface Company extends CompanySpec {
  sectorName: string;
  annual: Period[];
  quarters: Period[];
  ttm: Period;
  prices: PricePoint[];
  m: Metrics;
}

/** Capital-market assumptions used for WACC (visible and adjustable in Profi mode later). */
export const MARKET_ASSUMPTIONS = { riskFree: 0.042, marketPremium: 0.05, costOfDebt: 0.05 };

// ---------- deterministic randomness ----------

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => {
    const u = Math.max(next(), 1e-9);
    const v = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const jitter = (amp: number) => (next() * 2 - 1) * amp;
  return { next, normal, jitter };
}

// ---------- generators ----------

function makePeriod(
  label: string,
  revenue: number,
  ebitMargin: number,
  s: CompanySpec,
  capexPct: number,
  shares: number,
  ocfMargin: number,
): Period {
  const ebit = revenue * ebitMargin;
  const da = revenue * s.daPct;
  const netIncome = ebit * s.netToEbit;
  const ocf = revenue * ocfMargin;
  const capex = revenue * capexPct;
  return {
    label,
    revenue,
    ebit,
    ebitda: M.ebitda(ebit, da),
    da,
    netIncome,
    eps: netIncome / shares,
    shares,
    ocf,
    capex,
    fcf: M.freeCashflow(ocf, capex),
  };
}

function ocfFor(s: CompanySpec, ebitMargin: number) {
  return s.ocfMargin + (ebitMargin - s.ebitMarginEnd) * 0.8;
}

function buildAnnual(s: CompanySpec): Period[] {
  const r = rng(hash(s.ticker + "annual"));
  const years = Array.from({ length: 10 }, (_, i) => 2016 + i);
  const rev: number[] = new Array(10);
  rev[9] = s.revenue;
  rev[8] = s.revenue / (1 + s.growthNow);
  for (let k = 7; k >= 0; k--) rev[k] = rev[k + 1] / (1 + s.revenueCagr * (1 + r.jitter(0.25)));
  return years.map((y, k) => {
    const t = k / 9;
    const last = k === 9;
    const em = last ? s.ebitMarginEnd : s.ebitMarginStart + (s.ebitMarginEnd - s.ebitMarginStart) * t + r.jitter(0.012);
    const capexPct = s.capexStart + (s.capexEnd - s.capexStart) * t * t;
    const shares = s.shares * (1 + s.buyback) ** (9 - k);
    const ocfM = ocfFor(s, em) + (last ? 0 : r.jitter(0.01));
    return makePeriod(`GJ ${y}`, rev[k], em, s, capexPct, shares, ocfM);
  });
}

const Q_LABELS = ["Q4 24", "Q1 25", "Q2 25", "Q3 25", "Q4 25", "Q1 26", "Q2 26", "Q3 26"];

function buildQuarters(s: CompanySpec): Period[] {
  const r = rng(hash(s.ticker + "quarters"));
  const step = (i: number) => (1 + s.growthNow) ** (i / 4);
  const base = s.revenue / [0, 1, 2, 3].reduce((a, i) => a + step(i), 0);
  return Q_LABELS.map((label, idx) => {
    const i = idx - 1; // FY quarters are i = 0..3
    const revenue = base * step(i) * (1 + r.jitter(0.015));
    const em = s.ebitMarginEnd + r.jitter(0.01);
    const shares = s.shares / (1 + s.buyback) ** ((i - 3) / 4);
    return makePeriod(label, revenue, em, s, s.capexEnd + r.jitter(0.006), shares, ocfFor(s, em) + r.jitter(0.012));
  });
}

function sumPeriods(label: string, ps: Period[]): Period {
  const add = (k: keyof Omit<Period, "label">) => ps.reduce((a, p) => a + p[k], 0);
  return {
    label,
    revenue: add("revenue"),
    ebit: add("ebit"),
    ebitda: add("ebitda"),
    da: add("da"),
    netIncome: add("netIncome"),
    eps: add("eps"),
    shares: ps.at(-1)?.shares ?? 0,
    ocf: add("ocf"),
    capex: add("capex"),
    fcf: add("fcf"),
  };
}

function tradingDaysBack(fromIso: string, n: number): string[] {
  const out: string[] = [];
  const d = parseDay(fromIso);
  while (out.length < n) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return out;
}

const DAYS_5Y = 252 * 5;

function buildPrices(s: CompanySpec): PricePoint[] {
  // Trend line + mean-reverting noise (Ornstein-Uhlenbeck): realistic daily moves,
  // but the price never drifts implausibly far from the 5-year trend.
  const r = rng(hash(s.ticker + "prices"));
  const n = DAYS_5Y + 1;
  const dates = tradingDaysBack(DEMO_TODAY, n).reverse();
  const end = Math.log(s.price);
  const start = end - 5 * Math.log(1 + s.ret5y);
  const sd = s.vol / Math.sqrt(252);
  const k = 1 / 70;
  const x = [0];
  for (let i = 1; i < n; i++) x.push(x[i - 1] * (1 - k) + sd * r.normal());
  const last = x[n - 1];
  const logp = x.map((v, i) => start + ((end - start) * i) / (n - 1) + v - (last * i) / (n - 1));
  const prices = logp.map(Math.exp);
  prices[n - 1] = s.price;
  prices[n - 2] = s.price / (1 + s.change1d);
  return dates.map((d, i) => ({ d, p: prices[i] }));
}

function computeMetrics(s: CompanySpec, ttm: Period, prevTtm: Period, prices: PricePoint[]): Metrics {
  const marketCap = s.price * s.shares;
  const ev = M.enterpriseValue(marketCap, s.debt, s.cash);
  const pe = M.pe(s.price, ttm.eps);
  const nopat = M.nopat(ttm.ebit, s.tax);
  const ic = M.investedCapital(s.equity, s.debt, s.cash);
  const roic = M.roic(nopat, ic);
  const ke = M.costOfEquity(MARKET_ASSUMPTIONS.riskFree, s.beta, MARKET_ASSUMPTIONS.marketPremium);
  const wacc = M.wacc({
    equityWeight: marketCap / (marketCap + s.debt),
    costOfEquity: ke,
    costOfDebt: MARKET_ASSUMPTIONS.costOfDebt,
    taxRate: M.normalizedTax(s.tax),
  });
  const netDebt = s.debt - s.cash;
  const fairValue = M.fairValueMultiple(s.fwdEps, s.peMedian5y);
  const back = (n: number) => prices[Math.max(0, prices.length - 1 - n)].p;
  return {
    marketCap,
    ev,
    epsTtm: ttm.eps,
    pe,
    fwdPe: M.pe(s.price, s.fwdEps),
    peg: M.peg(pe, s.epsGrowth),
    revenueGrowth: ttm.revenue / prevTtm.revenue - 1,
    ebitMargin: M.margin(ttm.ebit, ttm.revenue),
    ebitdaMargin: M.margin(ttm.ebitda, ttm.revenue),
    netMargin: M.margin(ttm.netIncome, ttm.revenue),
    fcfMargin: M.margin(ttm.fcf, ttm.revenue),
    evEbitda: M.evToEbitda(ev, ttm.ebitda),
    fcfYield: M.fcfYield(ttm.fcf, marketCap),
    nopat,
    investedCapital: ic,
    roic,
    costOfEquity: ke,
    wacc,
    spread: roic == null ? null : roic - wacc,
    netDebt,
    netDebtToEbitda: ttm.ebitda > 0 ? netDebt / ttm.ebitda : null,
    fairValue,
    fairUpside: M.upside(fairValue, s.price),
    ret1y: s.price / back(252) - 1,
    ret5y: s.price / back(DAYS_5Y) - 1,
  };
}

function build(s: CompanySpec): Company {
  const annual = buildAnnual(s);
  const quarters = buildQuarters(s);
  const ttm = sumPeriods("TTM", quarters.slice(4));
  const prevTtm = sumPeriods("TTM Vorjahr", quarters.slice(0, 4));
  const prices = buildPrices(s);
  return {
    ...s,
    sectorName: SECTORS[s.sector].name,
    annual,
    quarters,
    ttm,
    prices,
    m: computeMetrics(s, ttm, prevTtm, prices),
  };
}

let cache: Company[] | null = null;

export function getCompanies(): Company[] {
  if (!cache) cache = SPECS.map(build);
  return cache;
}

export function getCompany(ticker: string): Company | undefined {
  const t = ticker.toUpperCase();
  return getCompanies().find((c) => c.ticker === t);
}

export function getTickers(): string[] {
  return SPECS.map((s) => s.ticker);
}

/** Same sector first, then closest market cap. */
export function getPeers(ticker: string, n = 5): Company[] {
  const c = getCompany(ticker);
  if (!c) return [];
  return getCompanies()
    .filter((x) => x.ticker !== c.ticker)
    .sort((a, b) => {
      const sa = a.sector === c.sector ? 0 : 1;
      const sb = b.sector === c.sector ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return Math.abs(Math.log(a.m.marketCap / c.m.marketCap)) - Math.abs(Math.log(b.m.marketCap / c.m.marketCap));
    })
    .slice(0, n);
}

export function searchCompanies(q: string): Company[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return getCompanies().filter(
    (c) =>
      c.ticker.toLowerCase().startsWith(s) ||
      c.name.toLowerCase().includes(s) ||
      c.industry.toLowerCase().includes(s),
  );
}

export const DATA_NOTE = "Demo-Daten, illustrativ und nicht aktuell";
