// Kennzahlen-Engine: pure, deterministic formulas (PRD section "Kennzahlen-Definitionen").
// The language model never computes numbers; every figure in the app comes from here.
// Ratios are returned as fractions (0.2 = 20 %). null means "nicht aussagekräftig".

export const US_STATUTORY_TAX = 0.21;

export function eps(netIncome: number, dilutedShares: number): number | null {
  return dilutedShares > 0 ? netIncome / dilutedShares : null;
}

export function margin(part: number, revenue: number): number | null {
  return revenue > 0 ? part / revenue : null;
}

export function ebitda(ebit: number, depreciation: number): number {
  return ebit + depreciation;
}

/** KGV. EPS ≤ 0 → not meaningful. */
export function pe(price: number, epsValue: number | null): number | null {
  if (epsValue == null || epsValue <= 0) return null;
  return price / epsValue;
}

/** PEG = KGV ÷ expected annual EPS growth in percent. Growth ≤ 0 → not shown. */
export function peg(peValue: number | null, growth: number): number | null {
  if (peValue == null || growth <= 0) return null;
  return peValue / (growth * 100);
}

export function enterpriseValue(
  marketCap: number,
  debt: number,
  cash: number,
  minorities = 0,
  preferred = 0,
): number {
  return marketCap + debt - cash + minorities + preferred;
}

export function evToEbitda(ev: number, ebitdaValue: number): number | null {
  return ebitdaValue > 0 ? ev / ebitdaValue : null;
}

export function freeCashflow(operatingCashflow: number, capex: number): number {
  return operatingCashflow - capex;
}

export function fcfYield(fcf: number, marketCap: number): number | null {
  return marketCap > 0 ? fcf / marketCap : null;
}

/** Effective tax rate outside 0–40 % falls back to the statutory rate (US: 21 %). */
export function normalizedTax(effective: number, statutory = US_STATUTORY_TAX): number {
  return effective < 0 || effective > 0.4 ? statutory : effective;
}

export function nopat(ebit: number, taxRate: number): number {
  return ebit * (1 - normalizedTax(taxRate));
}

export function investedCapital(equity: number, debt: number, cash: number): number {
  return equity + debt - cash;
}

export function roic(nopatValue: number, investedCapitalValue: number): number | null {
  return investedCapitalValue > 0 ? nopatValue / investedCapitalValue : null;
}

export function costOfEquity(riskFree: number, beta: number, marketPremium: number): number {
  return riskFree + beta * marketPremium;
}

export interface WaccInput {
  equityWeight: number; // E / (E + D)
  costOfEquity: number;
  costOfDebt: number;
  taxRate: number;
}

export function wacc({ equityWeight, costOfEquity: ke, costOfDebt: kd, taxRate }: WaccInput): number {
  const dw = 1 - equityWeight;
  return equityWeight * ke + dw * kd * (1 - taxRate);
}

export function presentValue(cashflow: number, rate: number, years: number): number {
  return cashflow / (1 + rate) ** years;
}

export function fairValueMultiple(epsAssumption: number, peAssumption: number): number {
  return epsAssumption * peAssumption;
}

export function upside(value: number, price: number): number {
  return value / price - 1;
}

export interface Scenario {
  id: "bull" | "base" | "bear";
  low: number;
  high: number;
  probability: number; // 0..1
}

export const scenarioMid = (s: Scenario) => (s.low + s.high) / 2;

/** Σ probability × scenario midpoint. Probabilities must sum to 1. */
export function weightedTarget(scenarios: Scenario[]): number {
  return scenarios.reduce((sum, s) => sum + s.probability * scenarioMid(s), 0);
}

/** Implied earnings growth from reinvestment: reinvestment rate × return on new capital. */
export function reinvestmentGrowth(reinvestmentRate: number, returnOnCapital: number): number {
  return reinvestmentRate * returnOnCapital;
}

export function compound(start: number, growth: number, years: number): number {
  return start * (1 + growth) ** years;
}

export interface DcfInput {
  fcf0: number; // last free cashflow
  growth: number; // explicit growth p.a.
  years: number;
  discount: number; // WACC
  terminalGrowth: number;
  netDebt: number;
  shares: number;
}

export interface DcfResult {
  flows: { year: number; fcf: number; pv: number }[];
  pvExplicit: number;
  terminalValue: number;
  pvTerminal: number;
  enterpriseValue: number;
  equityValue: number;
  perShare: number | null;
}

/** DCF: PV of explicit free cashflows + PV of Gordon terminal value, minus net debt. */
export function dcf(i: DcfInput): DcfResult {
  const flows = Array.from({ length: i.years }, (_, k) => {
    const year = k + 1;
    const fcf = i.fcf0 * (1 + i.growth) ** year;
    return { year, fcf, pv: presentValue(fcf, i.discount, year) };
  });
  const pvExplicit = flows.reduce((s, f) => s + f.pv, 0);
  const last = flows.at(-1)?.fcf ?? i.fcf0;
  const spread = i.discount - i.terminalGrowth;
  const terminalValue = spread > 0 ? (last * (1 + i.terminalGrowth)) / spread : 0;
  const pvTerminal = presentValue(terminalValue, i.discount, i.years);
  const ev = pvExplicit + pvTerminal;
  const equity = ev - i.netDebt;
  return {
    flows,
    pvExplicit,
    terminalValue,
    pvTerminal,
    enterpriseValue: ev,
    equityValue: equity,
    perShare: i.shares > 0 ? equity / i.shares : null,
  };
}
