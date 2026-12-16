"use client";

import { useState } from "react";
import { getCompany, type Period } from "@/lib/data/companies";
import { fmtBig, fmtMoney, fmtNum, fmtPct } from "@/lib/format";
import { useStore } from "@/lib/store";
import { Columns } from "../../charts";
import { Card, Chip, cx, InfoButton, Segmented, Stat } from "../../ui";

type MetricKey = "revenue" | "ebit" | "netIncome" | "eps" | "fcf" | "capex" | "ebitMargin" | "shares";

const METRICS: { key: MetricKey; label: string; info?: string; get: (p: Period) => number; fmt: (v: number) => string; color: string }[] = [
  { key: "revenue", label: "Umsatz", info: "revenueGrowth", get: (p) => p.revenue, fmt: (v) => fmtBig(v), color: "var(--s1)" },
  { key: "ebit", label: "EBIT", info: "ebit", get: (p) => p.ebit, fmt: (v) => fmtBig(v), color: "var(--s1)" },
  { key: "netIncome", label: "Nettogewinn", get: (p) => p.netIncome, fmt: (v) => fmtBig(v), color: "var(--s1)" },
  { key: "eps", label: "Gewinn je Aktie", info: "eps", get: (p) => p.eps, fmt: (v) => fmtMoney(v), color: "var(--s3)" },
  { key: "fcf", label: "Free Cashflow", info: "fcf", get: (p) => p.fcf, fmt: (v) => fmtBig(v), color: "var(--s3)" },
  { key: "capex", label: "Investitionen", get: (p) => p.capex, fmt: (v) => fmtBig(v), color: "var(--s2)" },
  { key: "ebitMargin", label: "EBIT-Marge", info: "ebitMargin", get: (p) => p.ebit / p.revenue, fmt: (v) => fmtPct(v), color: "var(--s4)" },
  { key: "shares", label: "Aktienanzahl", get: (p) => p.shares, fmt: (v) => `${fmtNum(v, 2)} Mrd.`, color: "var(--s2)" },
];

const BASIC: MetricKey[] = ["revenue", "netIncome", "eps", "fcf"];

export function FinanzenView({ ticker }: { ticker: string }) {
  const c = getCompany(ticker)!;
  const mode = useStore((s) => s.mode);
  const [period, setPeriod] = useState<"jahr" | "quartal">("jahr");
  const [key, setKey] = useState<MetricKey>("revenue");
  const metrics = mode === "profi" ? METRICS : METRICS.filter((m) => BASIC.includes(m.key) || m.key === key);
  const m = METRICS.find((x) => x.key === key)!;
  const rows = period === "jahr" ? c.annual : c.quarters;
  const data = rows.map((p) => ({ label: period === "jahr" ? p.label.replace("GJ 20", "’") : p.label.replace(" ", "/"), value: m.get(p) }));
  const first = m.get(c.annual[0]);
  const last = m.get(c.annual.at(-1)!);
  const cagr = first > 0 && last > 0 ? Math.pow(last / first, 1 / 9) - 1 : null;
  const yoy = rows.length > 4 && period === "quartal" ? m.get(rows.at(-1)!) / m.get(rows.at(-5)!) - 1 : m.get(rows.at(-1)!) / m.get(rows.at(-2)!) - 1;

  const sentence = (() => {
    if (key === "ebitMargin") return `Die EBIT-Marge lag zuletzt bei ${fmtPct(last)}, vor zehn Jahren bei ${fmtPct(first)}.`;
    if (key === "shares") return `Die Aktienanzahl hat sich in zehn Jahren um ${fmtPct(Math.abs(last / first - 1), 0)} ${last < first ? "verringert. Rückkäufe erhöhen deinen Anteil am Unternehmen." : "erhöht. Neue Aktien verwässern deinen Anteil."}`;
    if (cagr == null) return `${m.label} war im Zeitraum teilweise negativ, eine Wachstumsrate ist nicht sinnvoll.`;
    return `${m.label} ist in zehn Jahren um durchschnittlich ${fmtPct(cagr)} pro Jahr gewachsen.`;
  })();

  const ttm = c.ttm;
  const tableRows: { label: string; get: (p: Period) => string; bold?: boolean }[] = [
    { label: "Umsatz", get: (p) => fmtNum(p.revenue, 1), bold: true },
    { label: "EBITDA", get: (p) => fmtNum(p.ebitda, 1) },
    { label: "EBIT", get: (p) => fmtNum(p.ebit, 1) },
    { label: "EBIT-Marge", get: (p) => fmtPct(p.ebit / p.revenue) },
    { label: "Nettogewinn", get: (p) => fmtNum(p.netIncome, 1), bold: true },
    { label: "EPS ($)", get: (p) => fmtNum(p.eps, 2) },
    { label: "Operativer Cashflow", get: (p) => fmtNum(p.ocf, 1) },
    { label: "Investitionen", get: (p) => fmtNum(-p.capex, 1) },
    { label: "Free Cashflow", get: (p) => fmtNum(p.fcf, 1), bold: true },
    { label: "Aktien (Mrd.)", get: (p) => fmtNum(p.shares, 2) },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2" title={<>{m.label}{m.info && <InfoButton k={m.info} />}</>} action={<Segmented size="sm" options={[{ value: "jahr", label: "10 Jahre" }, { value: "quartal", label: "8 Quartale" }]} value={period} onChange={setPeriod} label="Zeitraum" />}>
        <div className="no-scrollbar -mx-5 mb-5 flex gap-1.5 overflow-x-auto px-5 pb-0.5">
          {metrics.map((x) => (
            <Chip key={x.key} active={x.key === key} onClick={() => setKey(x.key)}>{x.label}</Chip>
          ))}
        </div>
        <Columns data={data} format={m.fmt} color={m.color} height={210} highlightLast />
        <p className="mt-5 border-t border-line pt-4 text-[14px] leading-relaxed">
          {sentence}{" "}
          <span className="text-ink2">
            Zuletzt {period === "quartal" ? "gegenüber dem Vorjahresquartal" : "gegenüber dem Vorjahr"}:{" "}
            <span className={cx("num font-semibold", yoy >= 0 ? "text-green" : "text-red")}>{fmtPct(yoy, 1, true)}</span>
          </span>
        </p>
      </Card>

      <div className="space-y-4">
        <Card title="Vom Umsatz zum Cash" sub="Letzte 12 Monate, in Mrd. $">
          <Waterfall
            steps={[
              { label: "Umsatz", value: ttm.revenue, kind: "total" },
              { label: "Kosten", value: -(ttm.revenue - ttm.ebit), kind: "delta" },
              { label: "EBIT", value: ttm.ebit, kind: "total" },
              { label: "Zinsen & Steuern", value: ttm.netIncome - ttm.ebit, kind: "delta" },
              { label: "Nettogewinn", value: ttm.netIncome, kind: "total" },
            ]}
          />
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4">
            <div><p className="text-[12px] text-ink2">Op. Cashflow</p><p className="num text-[15px] font-semibold">{fmtNum(ttm.ocf, 0)}</p></div>
            <div><p className="text-[12px] text-ink2">− Investitionen</p><p className="num text-[15px] font-semibold">{fmtNum(ttm.capex, 0)}</p></div>
            <div><p className="text-[12px] text-ink2">= Free Cashflow</p><p className={cx("num text-[15px] font-semibold", ttm.fcf >= 0 ? "text-green" : "text-red")}>{fmtNum(ttm.fcf, 0)}</p></div>
          </div>
        </Card>
        <Card title="Bilanz">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            <Stat label="Cash" value={fmtBig(c.cash)} />
            <Stat label="Schulden" value={fmtBig(c.debt)} />
            <Stat label="Nettoverschuldung" value={c.m.netDebt < 0 ? <span className="text-green">Netto-Cash</span> : fmtBig(c.m.netDebt)} sub={c.m.netDebt < 0 ? fmtBig(-c.m.netDebt) : undefined} info="netDebt" />
            <Stat label="Eigenkapital" value={fmtBig(c.equity)} />
          </div>
        </Card>
      </div>

      <Card className="lg:col-span-3" flush title={period === "jahr" ? "Jahreszahlen" : "Quartalszahlen"} sub="In Mrd. $. Demo-Daten, aus Kennwerten abgeleitet und nicht identisch mit den veröffentlichten Zahlen.">
        <div className="thin-scrollbar overflow-x-auto pb-2">
          <table className="data-table min-w-[820px] text-[13px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-[1] bg-card">Position</th>
                {rows.map((p) => (
                  <th key={p.label} className="text-right">{p.label}</th>
                ))}
                <th className="bg-card2 text-right text-ink">12 M.</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((r) => (
                <tr key={r.label} className={r.bold ? "font-semibold" : ""}>
                  <td className="sticky left-0 z-[1] whitespace-nowrap bg-card">{r.label}</td>
                  {rows.map((p) => (
                    <td key={p.label} className="num text-right">{r.get(p)}</td>
                  ))}
                  <td className="num bg-card2 text-right">{r.get(ttm)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Waterfall({ steps }: { steps: { label: string; value: number; kind: "total" | "delta" }[] }) {
  const max = Math.max(...steps.map((s) => Math.abs(s.value)));
  // level before each step: totals reset it, deltas move it
  const before = steps.reduce<number[]>((acc, s, i) => {
    const prev = i === 0 ? 0 : steps[i - 1].kind === "total" ? steps[i - 1].value : acc[i - 1] + steps[i - 1].value;
    return [...acc, prev];
  }, []);
  return (
    <div className="space-y-2">
      {steps.map((s, i) => {
        const start = s.kind === "total" ? 0 : Math.min(before[i], before[i] + s.value);
        const width = Math.abs(s.value);
        return (
          <div key={s.label} className="flex items-center gap-3">
            <span className="w-[118px] shrink-0 text-[13px] text-ink2">{s.label}</span>
            <div className="relative h-4 flex-1">
              <div
                className="absolute h-full rounded-[4px]"
                style={{
                  left: `${(start / max) * 100}%`,
                  width: `${(width / max) * 100}%`,
                  background: s.kind === "total" ? "var(--s1)" : s.value < 0 ? "var(--red-fill)" : "var(--green-fill)",
                  opacity: s.kind === "total" ? 1 : 0.55,
                }}
              />
            </div>
            <span className="num w-12 shrink-0 text-right text-[13px] font-medium">{fmtNum(s.value, 0)}</span>
          </div>
        );
      })}
    </div>
  );
}
