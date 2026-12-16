// Prüfbeispiele from the PRD. Every change to a formula must keep these green.
import { describe, expect, it } from "vitest";
import {
  compound,
  dcf,
  enterpriseValue,
  eps,
  evToEbitda,
  fairValueMultiple,
  margin,
  normalizedTax,
  peg,
  presentValue,
  reinvestmentGrowth,
  roic,
  upside,
  wacc,
  weightedTarget,
} from "./metrics";

describe("Kennzahlen-Engine: Prüfbeispiele", () => {
  it("Aktienrückkauf: 1 Mrd. € Gewinn, Aktien von 100 auf 65 Mio.", () => {
    const before = eps(1000, 100)!;
    const after = eps(1000, 65)!;
    expect(before).toBe(10);
    expect(after).toBeCloseTo(15.38, 2);
    expect(after / before - 1).toBeCloseTo(0.538, 3);
  });

  it("Margen: Umsatz 100, EBITDA 30, EBIT 20", () => {
    expect(margin(30, 100)).toBeCloseTo(0.3);
    expect(margin(20, 100)).toBeCloseTo(0.2);
  });

  it("PEG: KGV 30 bei 40 %, KGV 15 bei 8 %", () => {
    expect(peg(30, 0.4)).toBeCloseTo(0.75, 2);
    expect(peg(15, 0.08)).toBeCloseTo(1.88, 2);
    expect(peg(15, 0)).toBeNull();
  });

  it("Enterprise Value: 100 + 30 − 10", () => {
    expect(enterpriseValue(100, 30, 10)).toBe(120);
  });

  it("EV/EBITDA: 80 bzw. 180 bei EBITDA 20", () => {
    expect(evToEbitda(enterpriseValue(100, 0, 20), 20)).toBe(4);
    expect(evToEbitda(enterpriseValue(100, 80, 0), 20)).toBe(9);
    expect(evToEbitda(100, 0)).toBeNull();
  });

  it("ROIC: NOPAT 20 auf 100 bzw. 500", () => {
    expect(roic(20, 100)).toBeCloseTo(0.2);
    expect(roic(20, 500)).toBeCloseTo(0.04);
  });

  it("WACC: 70 % EK zu 10 %, 30 % FK zu 5 %, Steuern 25 %", () => {
    const w = wacc({ equityWeight: 0.7, costOfEquity: 0.1, costOfDebt: 0.05, taxRate: 0.25 });
    expect(w).toBeCloseTo(0.08125, 5);
  });

  it("Barwert: 100 € in 10 Jahren bei 10 %", () => {
    expect(presentValue(100, 0.1, 10)).toBeCloseTo(38.55, 2);
  });

  it("Fair Value: EPS 15,50 $ × KGV 23, Kurs 282,50 $", () => {
    const fv = fairValueMultiple(15.5, 23);
    expect(fv).toBeCloseTo(356.5, 2);
    expect(upside(fv, 282.5)).toBeCloseTo(0.262, 3);
  });

  it("Gewichtetes Kursziel: 25/55/20 % bei 460/360/245 $", () => {
    const t = weightedTarget([
      { id: "bull", low: 420, high: 500, probability: 0.25 },
      { id: "base", low: 330, high: 390, probability: 0.55 },
      { id: "bear", low: 220, high: 270, probability: 0.2 },
    ]);
    expect(t).toBeCloseTo(362, 2);
    expect(upside(t, 282.5)).toBeCloseTo(0.281, 3);
  });

  it("Compounding: 70 % × 26 %, Start 100", () => {
    const g = reinvestmentGrowth(0.7, 0.26);
    expect(g).toBeCloseTo(0.182, 3);
    expect(compound(100, g, 5)).toBeCloseTo(230.7, 1);
  });

  it("Steuersatz außerhalb 0–40 % fällt auf 21 % zurück", () => {
    expect(normalizedTax(0.16)).toBe(0.16);
    expect(normalizedTax(0.55)).toBe(0.21);
    expect(normalizedTax(-0.1)).toBe(0.21);
  });

  it("DCF: Terminal Value nur bei WACC > ewigem Wachstum", () => {
    const r = dcf({ fcf0: 100, growth: 0, years: 1, discount: 0.1, terminalGrowth: 0, netDebt: 0, shares: 10 });
    // 100/1.1 + (100/0.1)/1.1 = 90.91 + 909.09
    expect(r.enterpriseValue).toBeCloseTo(1000, 1);
    expect(r.perShare).toBeCloseTo(100, 1);
    const bad = dcf({ fcf0: 100, growth: 0, years: 1, discount: 0.02, terminalGrowth: 0.03, netDebt: 0, shares: 10 });
    expect(bad.terminalValue).toBe(0);
  });
});
