"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Plus, Trophy, X } from "lucide-react";
import { getCompanies, getCompany, getPeers, type Company } from "@/lib/data/companies";
import { fmtBig, fmtDate, fmtMult, fmtNum, fmtPct, fmtPp } from "@/lib/format";
import { fiveAnswers, STATUS_LABEL } from "@/lib/insights";
import { FREE_LIMITS, useStore } from "@/lib/store";
import { LineChart, SERIES_COLORS } from "../charts";
import { RANGES, sliceRange, thin, type Range } from "../stock";
import { Card, cx, InfoButton, PageHeader, SectionTitle, Segmented, StatusDot, TickerMark, UpgradeHint } from "../ui";

interface Row {
  label: string;
  info?: string;
  get: (c: Company) => number | null;
  fmt: (v: number | null) => string;
  better: "high" | "low" | "none";
}

const GROUPS: { name: string; rows: Row[] }[] = [
  {
    name: "Wachstum",
    rows: [
      { label: "Umsatzwachstum", info: "revenueGrowth", get: (c) => c.m.revenueGrowth, fmt: (v) => fmtPct(v), better: "high" },
      { label: "Erw. Gewinnwachstum", get: (c) => c.epsGrowth, fmt: (v) => fmtPct(v, 0), better: "high" },
    ],
  },
  {
    name: "Profitabilität",
    rows: [
      { label: "EBIT-Marge", info: "ebitMargin", get: (c) => c.m.ebitMargin, fmt: (v) => fmtPct(v), better: "high" },
      { label: "Netto-Marge", get: (c) => c.m.netMargin, fmt: (v) => fmtPct(v), better: "high" },
      { label: "FCF-Marge", info: "fcf", get: (c) => c.m.fcfMargin, fmt: (v) => fmtPct(v), better: "high" },
    ],
  },
  {
    name: "Kapitaleffizienz",
    rows: [
      { label: "ROIC", info: "roic", get: (c) => c.m.roic, fmt: (v) => fmtPct(v, 0), better: "high" },
      { label: "WACC", info: "wacc", get: (c) => c.m.wacc, fmt: (v) => fmtPct(v), better: "low" },
      { label: "ROIC − WACC", info: "spread", get: (c) => c.m.spread, fmt: (v) => fmtPp(v, 0), better: "high" },
    ],
  },
  {
    name: "Bewertung",
    rows: [
      { label: "KGV", info: "kgv", get: (c) => c.m.pe, fmt: (v) => fmtMult(v), better: "low" },
      { label: "Forward-KGV", info: "fwdKgv", get: (c) => c.m.fwdPe, fmt: (v) => fmtMult(v), better: "low" },
      { label: "PEG", info: "peg", get: (c) => c.m.peg, fmt: (v) => fmtMult(v, 2), better: "low" },
      { label: "EV/EBITDA", info: "evEbitda", get: (c) => c.m.evEbitda, fmt: (v) => fmtMult(v), better: "low" },
      { label: "FCF-Rendite", info: "fcfYield", get: (c) => c.m.fcfYield, fmt: (v) => fmtPct(v), better: "high" },
    ],
  },
  {
    name: "Bilanz & Markt",
    rows: [
      { label: "Nettoschulden/EBITDA", info: "netDebt", get: (c) => c.m.netDebtToEbitda, fmt: (v) => fmtMult(v), better: "low" },
      { label: "Börsenwert", info: "marketCap", get: (c) => c.m.marketCap, fmt: (v) => fmtBig(v), better: "none" },
      { label: "Beta", info: "beta", get: (c) => c.beta, fmt: (v) => fmtNum(v, 2), better: "none" },
      { label: "Dividendenrendite", info: "dividendYield", get: (c) => c.dividendYield, fmt: (v) => fmtPct(v), better: "none" },
    ],
  },
];

function winner(cs: Company[], r: Row): string | null {
  if (r.better === "none") return null;
  let best: Company | null = null;
  let bv = 0;
  for (const c of cs) {
    const v = r.get(c);
    if (v == null || !Number.isFinite(v)) continue;
    if (!best || (r.better === "high" ? v > bv : v < bv)) {
      best = c;
      bv = v;
    }
  }
  return best?.ticker ?? null;
}

function ParamSync() {
  const params = useSearchParams();
  const setCompare = useStore((s) => s.setCompare);
  const plan = useStore((s) => s.plan);
  const t = params.get("t");
  useEffect(() => {
    if (!t) return;
    const list = t.split(",").map((x) => x.toUpperCase()).filter((x) => getCompany(x));
    if (list.length) setCompare(list.slice(0, plan === "free" ? FREE_LIMITS.compare : 4));
  }, [t, setCompare, plan]);
  return null;
}

export function VergleichView() {
  const compare = useStore((s) => s.compare);
  const setCompare = useStore((s) => s.setCompare);
  const plan = useStore((s) => s.plan);
  const [range, setRange] = useState<Range>("1J");
  const [adding, setAdding] = useState(false);
  const max = plan === "free" ? FREE_LIMITS.compare : 4;
  const cs = compare.map((t) => getCompany(t)).filter((c): c is Company => !!c);

  const chart = useMemo(() => {
    if (!cs.length) return null;
    const slices = cs.map((c) => sliceRange(c.prices, range));
    const labels = thin(slices[0].map((p) => p.d));
    const series = cs.map((c, i) => {
      const s = slices[i];
      const base = s[0].p;
      return { name: c.ticker, color: SERIES_COLORS[i], values: thin(s.map((p) => (p.p / base) * 100)) };
    });
    return { labels, series };
  }, [cs, range]);

  const wins = useMemo(() => {
    const out: Record<string, number> = {};
    cs.forEach((c) => (out[c.ticker] = 0));
    GROUPS.forEach((g) => g.rows.forEach((r) => {
      const w = winner(cs, r);
      if (w) out[w] += 1;
    }));
    return out;
  }, [cs]);

  const peers = cs[0] ? getPeers(cs[0].ticker, 6).filter((p) => !compare.includes(p.ticker)).slice(0, 4) : [];
  const add = (t: string) => {
    if (compare.length >= max || compare.includes(t)) return;
    setCompare([...compare, t]);
    setAdding(false);
  };

  const summary = useMemo(() => {
    if (cs.length < 2) return null;
    const by = (f: (c: Company) => number | null, high = true) =>
      [...cs].filter((c) => f(c) != null).sort((a, b) => (high ? f(b)! - f(a)! : f(a)! - f(b)!))[0];
    const fast = by((c) => c.m.revenueGrowth);
    const quality = by((c) => c.m.spread);
    const cheap = by((c) => c.m.peg, false);
    return `${fast.name} wächst am schnellsten, ${quality.name} schafft pro investiertem Dollar den meisten Wert${cheap ? ` und ${cheap.name} ist im Verhältnis zum Wachstum (PEG) am günstigsten` : ""}.`;
  }, [cs]);

  return (
    <>
      <Suspense fallback={null}>
        <ParamSync />
      </Suspense>
      <PageHeader title="Vergleich" sub="Bis zu vier Aktien nebeneinander. Die bessere Kennzahl pro Zeile ist markiert, eingeordnet wird in Worten." />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {cs.map((c, i) => (
          <span key={c.ticker} className="flex items-center gap-2 rounded-full bg-card py-1 pl-1 pr-2 shadow-[var(--shadow)]">
            <TickerMark ticker={c.ticker} size={28} />
            <span className="text-[15px] font-semibold">{c.name}</span>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: SERIES_COLORS[i] }} />
            {cs.length > 1 && (
              <button onClick={() => setCompare(compare.filter((x) => x !== c.ticker))} aria-label={`${c.ticker} entfernen`} className="rounded-full p-1 text-ink3 hover:bg-card2 hover:text-ink">
                <X size={14} />
              </button>
            )}
          </span>
        ))}
        {compare.length < max && (
          <div className="relative">
            <button onClick={() => setAdding((v) => !v)} className="flex items-center gap-1.5 rounded-full border border-dashed border-ink3 px-3.5 py-2 text-[14px] font-medium text-ink2 hover:border-blue hover:text-blue">
              <Plus size={16} /> Aktie hinzufügen
            </button>
            {adding && (
              <div className="absolute left-0 top-full z-20 mt-2 max-h-80 w-64 overflow-y-auto rounded-2xl bg-card p-1.5 shadow-2xl">
                {getCompanies().filter((c) => !compare.includes(c.ticker)).map((c) => (
                  <button key={c.ticker} onClick={() => add(c.ticker)} className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-card2">
                    <TickerMark ticker={c.ticker} size={28} />
                    <span className="text-[14px] font-medium">{c.name}</span>
                    <span className="ml-auto text-[12px] text-ink2">{c.ticker}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {plan === "free" && compare.length >= max && (
        <div className="mb-5 max-w-xl"><UpgradeHint text="Im Free-Plan vergleichst du zwei Aktien. Mit Plus bis zu vier." compact /></div>
      )}

      {peers.length > 0 && compare.length < max && (
        <p className="-mt-2 mb-6 text-[14px] text-ink2">
          Passend zu {cs[0].name}:{" "}
          {peers.map((p, i) => (
            <span key={p.ticker}>
              <button onClick={() => add(p.ticker)} className="font-medium text-blue hover:underline">{p.name}</button>
              {i < peers.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle title="Kursentwicklung" action={<Segmented size="sm" options={RANGES} value={range} onChange={setRange} label="Zeitraum" />} />
          {chart && (
            <LineChart labels={chart.labels} series={chart.series} height={240} baseline={100} format={(v) => fmtNum(v, 0)} labelFormat={(l) => fmtDate(l)} area={false} />
          )}
          <p className="mt-2 text-[12px] text-ink3">Indexiert: Startwert = 100. So sind unterschiedlich teure Aktien vergleichbar.</p>
        </Card>

        <Card className="flex flex-col">
          <SectionTitle title="Auf einen Blick" action={<Trophy size={18} className="text-ink3" />} />
          {summary && <p className="text-[15px] leading-relaxed">{summary}</p>}
          <ul className="mt-4 space-y-2.5">
            {cs.map((c, i) => (
              <li key={c.ticker} className="flex items-center gap-2 text-[14px]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: SERIES_COLORS[i] }} />
                <span className="flex-1 font-medium">{c.name}</span>
                <span className="num text-ink2">{wins[c.ticker]} Bestwerte</span>
              </li>
            ))}
          </ul>
          <p className="mt-auto pt-4 text-[12px] text-ink3">Bestwerte zählen nur, wo „mehr“ oder „weniger“ eindeutig besser ist. Keine Empfehlung.</p>
        </Card>

        <Card className="lg:col-span-3">
          <SectionTitle title="Die fünf Fragen" />
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[560px] text-[14px]">
              <thead>
                <tr className="text-left text-[12px] text-ink2">
                  <th className="px-2 pb-2 font-medium">Frage</th>
                  {cs.map((c, i) => (
                    <th key={c.ticker} className="px-2 pb-2 font-semibold" style={{ color: SERIES_COLORS[i] }}>{c.ticker}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {fiveAnswers(cs[0] ?? getCompanies()[0]).map((a, qi) => (
                  <tr key={a.id}>
                    <td className="px-2 py-2.5 font-medium">{a.question}</td>
                    {cs.map((c) => {
                      const ans = fiveAnswers(c)[qi];
                      return (
                        <td key={c.ticker} className="px-2 py-2.5">
                          <span className="flex items-center gap-2">
                            <StatusDot status={ans.status} />
                            <span>{STATUS_LABEL[ans.status]}</span>
                            <span className="num text-[12px] text-ink2">{ans.value}</span>
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <SectionTitle title="Alle Kennzahlen" />
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[560px] text-[14px]">
              <thead>
                <tr>
                  <th className="px-2 pb-1 text-left text-[12px] font-medium text-ink2">Kennzahl</th>
                  {cs.map((c, i) => (
                    <th key={c.ticker} className="px-2 pb-1 text-right text-[13px] font-semibold" style={{ color: SERIES_COLORS[i] }}>{c.ticker}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GROUPS.map((g, gi) => (
                  <GroupRows key={g.name} g={g} cs={cs} first={gi === 0} />
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] text-ink3">
            Letzte 12 Monate, Demo-Daten. <Link href="/lernen" className="text-blue">Was bedeuten die Kennzahlen?</Link>
          </p>
        </Card>
      </div>
    </>
  );
}

function GroupRows({ g, cs, first }: { g: (typeof GROUPS)[number]; cs: Company[]; first: boolean }) {
  return (
    <>
      <tr>
        <th colSpan={cs.length + 1} className={cx("px-2 pb-1.5 text-left text-[12px] font-semibold uppercase tracking-wide text-ink2", first ? "pt-3" : "pt-7")}>
          {g.name}
        </th>
      </tr>
      {g.rows.map((r) => {
        const w = winner(cs, r);
        return (
          <tr key={r.label} className="border-t border-line">
            <td className="px-2 py-2.5">
              <span className="flex items-center gap-1.5">
                {r.label}
                {r.info && <InfoButton k={r.info} />}
              </span>
            </td>
            {cs.map((c, i) => (
              <td key={c.ticker} className={cx("num px-2 py-2.5 text-right", w === c.ticker ? "font-bold" : "text-ink2")}>
                <span className="inline-flex items-center gap-1.5">
                  {w === c.ticker && <span className="h-1.5 w-1.5 rounded-full" style={{ background: SERIES_COLORS[i] }} />}
                  {r.fmt(r.get(c))}
                </span>
              </td>
            ))}
          </tr>
        );
      })}
    </>
  );
}
