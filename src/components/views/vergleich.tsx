"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import { getCompanies, getCompany, getPeers, type Company } from "@/lib/data/companies";
import { fmtBig, fmtDate, fmtMult, fmtNum, fmtPct, fmtPp } from "@/lib/format";
import { fiveAnswers, STATUS_LABEL } from "@/lib/insights";
import { FREE_LIMITS, useStore } from "@/lib/store";
import { FairRange, LineChart, SERIES_COLORS } from "../charts";
import { RANGES, sliceRange, thin, useValuation, type Range } from "../stock";
import { Card, cx, InfoButton, Segmented, StatusDot, TextLink, UpgradeHint } from "../ui";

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

function AddMenu({ exclude, onAdd }: { exclude: string[]; onAdd: (t: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-9 items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3.5 text-[13.5px] font-medium text-ink2 transition-colors hover:border-blue hover:text-blue"
      >
        <Plus size={15} strokeWidth={2.2} /> Aktie hinzufügen
      </button>
      {open && (
        <div className="glass-strong sheet-in absolute left-0 top-full z-20 mt-2 max-h-80 w-72 overflow-y-auto rounded-[16px] p-1.5">
          {getCompanies()
            .filter((c) => !exclude.includes(c.ticker))
            .map((c) => (
              <button
                key={c.ticker}
                onClick={() => {
                  onAdd(c.ticker);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors hover:bg-card3"
              >
                <span className="ticker w-14 text-[12.5px]">{c.ticker}</span>
                <span className="truncate text-[14px]">{c.name}</span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

function SummaryRow({ c, color, wins }: { c: Company; color: string; wins: number }) {
  const v = useValuation(c);
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-medium">{c.name}</span>
        <span className="num text-[12.5px] text-ink2">{wins} Bestwerte</span>
      </span>
      <FairRange size="sm" price={c.price} fair={v.fair} scenarios={v.scenarios} />
    </li>
  );
}

export function VergleichView() {
  const compare = useStore((s) => s.compare);
  const setCompare = useStore((s) => s.setCompare);
  const plan = useStore((s) => s.plan);
  const [range, setRange] = useState<Range>("1J");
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
    GROUPS.forEach((g) =>
      g.rows.forEach((r) => {
        const w = winner(cs, r);
        if (w) out[w] += 1;
      }),
    );
    return out;
  }, [cs]);

  const peers = cs[0] ? getPeers(cs[0].ticker, 6).filter((p) => !compare.includes(p.ticker)).slice(0, 4) : [];
  const add = (t: string) => {
    if (compare.length >= max || compare.includes(t)) return;
    setCompare([...compare, t]);
  };

  const summary = useMemo(() => {
    if (cs.length < 2) return null;
    const by = (f: (c: Company) => number | null, high = true) => [...cs].filter((c) => f(c) != null).sort((a, b) => (high ? f(b)! - f(a)! : f(a)! - f(b)!))[0];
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

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {cs.map((c, i) => (
          <span key={c.ticker} className="flex h-9 items-center gap-2 rounded-full border border-line bg-card pl-3 pr-1.5 shadow-[var(--shadow)]">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: SERIES_COLORS[i] }} />
            <span className="ticker text-[12.5px]">{c.ticker}</span>
            <span className="text-[13.5px] font-medium">{c.name}</span>
            {cs.length > 1 ? (
              <button onClick={() => setCompare(compare.filter((x) => x !== c.ticker))} aria-label={`${c.ticker} aus dem Vergleich entfernen`} className="flex h-6 w-6 items-center justify-center rounded-full text-ink2 hover:bg-card2 hover:text-ink">
                <X size={13} strokeWidth={2.2} />
              </button>
            ) : (
              <span className="w-1.5" />
            )}
          </span>
        ))}
        {compare.length < max && <AddMenu exclude={compare} onAdd={add} />}
      </div>
      {peers.length > 0 && compare.length < max && (
        <p className="mb-6 text-[13px] text-ink2">
          Passend zu {cs[0].name}:{" "}
          {peers.map((p, i) => (
            <span key={p.ticker}>
              <button onClick={() => add(p.ticker)} className="font-medium text-blue hover:underline">{p.name}</button>
              {i < peers.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      )}
      {plan === "free" && compare.length >= max && (
        <div className="mb-6 max-w-xl">
          <UpgradeHint text="Im Free-Plan vergleichst du zwei Aktien. Mit Plus bis zu vier." compact />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Kursentwicklung" sub="Indexiert: Startwert = 100, so sind unterschiedlich teure Aktien vergleichbar." action={<Segmented size="sm" options={RANGES} value={range} onChange={setRange} label="Zeitraum" />}>
          {chart && <LineChart labels={chart.labels} series={chart.series} height={240} baseline={100} format={(v) => fmtNum(v, 0)} labelFormat={(l) => fmtDate(l)} area={false} />}
        </Card>

        <Card title="Auf einen Blick">
          {summary && <p className="text-[14.5px] leading-relaxed">{summary}</p>}
          <ul className="mt-3 divide-y divide-line border-t border-line">
            {cs.map((c, i) => (
              <SummaryRow key={c.ticker} c={c} color={SERIES_COLORS[i]} wins={wins[c.ticker]} />
            ))}
          </ul>
          <p className="mt-3 text-[12px] leading-snug text-ink2">Bestwerte zählen nur, wo „mehr“ oder „weniger“ eindeutig besser ist. Das Band zeigt Kurs, fairen Wert und Szenario-Spanne. Keine Empfehlung.</p>
        </Card>

        <Card className="lg:col-span-3" flush title="Die fünf Fragen" sub="Automatische Einordnung nach festen Regeln aus den Kennzahlen der letzten 12 Monate.">
          <div className="thin-scrollbar overflow-x-auto">
            <table className="data-table min-w-[620px]">
              <thead>
                <tr>
                  <th>Frage</th>
                  {cs.map((c, i) => (
                    <th key={c.ticker}>
                      <span className="inline-flex items-center gap-1.5 text-ink">
                        <span className="h-2 w-2 rounded-full" style={{ background: SERIES_COLORS[i] }} />
                        <span className="ticker">{c.ticker}</span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {fiveAnswers(cs[0] ?? getCompanies()[0]).map((a, qi) => (
                  <tr key={a.id}>
                    <td className="font-medium">{a.question}</td>
                    {cs.map((c) => {
                      const ans = fiveAnswers(c)[qi];
                      return (
                        <td key={c.ticker}>
                          <span className="flex items-center gap-2">
                            <StatusDot status={ans.status} />
                            <span>{STATUS_LABEL[ans.status]}</span>
                            <span className="num text-[12.5px] text-ink2">{ans.value}</span>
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

        <Card className="lg:col-span-3" flush title="Alle Kennzahlen" sub="Der bessere Wert pro Zeile ist hervorgehoben. Letzte 12 Monate, Demo-Daten." action={<TextLink href="/lernen">Kennzahlen erklärt</TextLink>}>
          <div className="thin-scrollbar overflow-x-auto">
            <table className="data-table min-w-[620px]">
              <thead>
                <tr>
                  <th>Kennzahl</th>
                  {cs.map((c, i) => (
                    <th key={c.ticker} className="w-[180px] text-right">
                      <span className="inline-flex items-center gap-1.5 text-ink">
                        <span className="h-2 w-2 rounded-full" style={{ background: SERIES_COLORS[i] }} />
                        <span className="ticker">{c.ticker}</span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GROUPS.map((g) => (
                  <GroupRows key={g.name} g={g} cs={cs} />
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <p className="mt-4 text-[12.5px] text-ink2">
        Tipp: Auf jeder Aktienseite gibt es „Vergleichen“. <Link href="/maerkte/screener" className="text-blue hover:underline">Im Screener</Link> findest du weitere Kandidaten.
      </p>
    </>
  );
}

function GroupRows({ g, cs }: { g: (typeof GROUPS)[number]; cs: Company[] }) {
  return (
    <>
      <tr>
        <td colSpan={cs.length + 1} className="pb-1.5 pt-5 text-[12px] font-semibold text-ink2">
          {g.name}
        </td>
      </tr>
      {g.rows.map((r) => {
        const w = winner(cs, r);
        return (
          <tr key={r.label}>
            <td>
              <span className="flex items-center gap-1.5">
                {r.label}
                {r.info && <InfoButton k={r.info} />}
              </span>
            </td>
            {cs.map((c, i) => (
              <td key={c.ticker} className={cx("num text-right", w === c.ticker ? "font-semibold" : "text-ink2")}>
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
