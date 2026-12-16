import { describe, expect, it } from "vitest";
import { getCompanies, getCompany, getPeers } from "./companies";

describe("demo data set", () => {
  it("is deterministic and anchored to the spec", () => {
    const g = getCompany("googl")!;
    expect(g.prices.at(-1)!.p).toBeCloseTo(282.5, 6);
    expect(g.prices.at(-1)!.d).toBe("2026-12-16");
    expect(g.m.fairValue).toBeCloseTo(356.5, 6);
    expect(g.m.fairUpside).toBeCloseTo(0.262, 3);
    expect(g.annual).toHaveLength(10);
    expect(g.annual.at(-1)!.revenue).toBeCloseTo(400, 6);
    expect(g.quarters).toHaveLength(8);
  });

  it("matches the 5-year return and last day change", () => {
    for (const c of getCompanies()) {
      const p = c.prices;
      expect(p.at(-1)!.p / p.at(-2)!.p - 1).toBeCloseTo(c.change1d, 6);
      expect(c.m.ret5y).toBeCloseTo((1 + c.ret5y) ** 5 - 1, 6);
    }
  });

  it("keeps the trading calendar free of weekends", () => {
    const days = getCompany("MSFT")!.prices.map((x) => new Date(x.d + "T00:00:00Z").getUTCDay());
    expect(days.some((d) => d === 0 || d === 6)).toBe(false);
  });

  it("returns sensible peers", () => {
    const peers = getPeers("AMD", 3).map((c) => c.ticker);
    expect(peers).toContain("NVDA");
    expect(peers).toContain("AVGO");
  });

  it("flags negative free cash flow instead of hiding it", () => {
    expect(getCompany("ORCL")!.ttm.fcf).toBeLessThan(0);
  });
});
