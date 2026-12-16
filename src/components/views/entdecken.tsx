"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Radar } from "lucide-react";
import { getCompanies, type Company } from "@/lib/data/companies";
import { CLOUD_SHARE, SECTORS, THEMES, type SectorId } from "@/lib/data/specs";
import { fmtMoney, fmtMult, fmtPct, fmtPp, fmtBig } from "@/lib/format";
import { useStore } from "@/lib/store";
import { ShareBar } from "../charts";
import { WatchButton } from "../stock";
import { Badge, Card, Chip, cx, Delta, PageHeader, PlusBadge, SectionTitle, Slider, TickerMark } from "../ui";

type Preset = "alle" | "qualitaet" | "wachstum" | "guenstig" | "dividende";
type SortKey = "name" | "growth" | "margin" | "roic" | "pe" | "peg" | "fair";

const PRESETS: { id: Preset; label: string; hint: string; f: (c: Company) => boolean }[] = [
  { id: "alle", label: "Alle", hint: "Das gesamte Demo-Universum", f: () => true },
  { id: "qualitaet", label: "Qualität", hint: "ROIC über 20 % und EBIT-Marge über 25 %", f: (c) => (c.m.roic ?? 0) > 0.2 && (c.m.ebitMargin ?? 0) > 0.25 },
  { id: "wachstum", label: "Wachstum", hint: "Umsatzwachstum über 15 %", f: (c) => c.m.revenueGrowth > 0.15 },
  { id: "guenstig", label: "Unter Ø-KGV", hint: "KGV unter dem eigenen 5-Jahres-Schnitt", f: (c) => c.m.pe != null && c.m.pe < c.peMedian5y },
  { id: "dividende", label: "Dividende", hint: "Dividendenrendite ab 0,7 %", f: (c) => c.dividendYield >= 0.007 },
];

type Sort = { k: SortKey; dir: 1 | -1 };

function Th({ k, children, right, sort, setSort }: { k: SortKey; children: React.ReactNode; right: boolean; sort: Sort; setSort: (f: (s: Sort) => Sort) => void }) {
  return (
    <th className={cx("px-2 pb-2 font-medium", right && "text-right")}>
      <button onClick={() => setSort((s) => ({ k, dir: s.k === k ? ((-s.dir) as 1 | -1) : k === "name" || k === "pe" || k === "peg" ? 1 : -1 }))} className={cx("inline-flex items-center gap-0.5", sort.k === k && "text-ink")}>
        {children}
        {sort.k === k && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    </th>
  );
}

export function EntdeckenView() {
  const all = getCompanies();
  const plan = useStore((s) => s.plan);
  const [preset, setPreset] = useState<Preset>("alle");
  const [sector, setSector] = useState<SectorId | "alle">("alle");
  const [minGrowth, setMinGrowth] = useState(0);
  const [maxPe, setMaxPe] = useState(80);
  const [minRoic, setMinRoic] = useState(0);
  const [sort, setSort] = useState<Sort>({ k: "growth", dir: -1 });

  const sectors = useMemo(() => {
    return (Object.keys(SECTORS) as SectorId[]).map((id) => {
      const cs = all.filter((c) => c.sector === id);
      const avg = (f: (c: Company) => number) => cs.reduce((s, c) => s + f(c), 0) / (cs.length || 1);
      return { id, cs, growth: avg((c) => c.m.revenueGrowth), ret: avg((c) => c.m.ret1y), cap: cs.reduce((s, c) => s + c.m.marketCap, 0) };
    });
  }, [all]);

  const value = (c: Company, k: SortKey): number | string => {
    switch (k) {
      case "name": return c.name;
      case "growth": return c.m.revenueGrowth;
      case "margin": return c.m.ebitMargin ?? -1;
      case "roic": return c.m.roic ?? -1;
      case "pe": return c.m.pe ?? 999;
      case "peg": return c.m.peg ?? 999;
      case "fair": return c.m.fairUpside;
    }
  };

  const p = PRESETS.find((x) => x.id === preset)!;
  const rows = all
    .filter(p.f)
    .filter((c) => sector === "alle" || c.sector === sector)
    .filter((c) => c.m.revenueGrowth >= minGrowth && (c.m.pe ?? 999) <= maxPe && (c.m.roic ?? 0) >= minRoic)
    .sort((a, b) => {
      const va = value(a, sort.k);
      const vb = value(b, sort.k);
      return (typeof va === "string" ? va.localeCompare(vb as string) : va - (vb as number)) * sort.dir;
    });

  const th = (k: SortKey, label: string, right = true) => <Th k={k} right={right} sort={sort} setSort={setSort}>{label}</Th>;

  return (
    <>
      <PageHeader title="Entdecken" sub="Sektoren, Themen und ein Screener, der Kennzahlen in Worte fasst." />

      <SectionTitle title="Sektoren" />
      <div className="no-scrollbar -mx-4 mb-8 flex gap-4 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:px-0">
        {sectors.map((s) => (
          <button
            key={s.id}
            onClick={() => setSector(sector === s.id ? "alle" : s.id)}
            className={cx("card min-w-[240px] p-4 text-left transition-all", sector === s.id && "ring-2 ring-blue")}
          >
            <div className="flex items-center justify-between">
              <p className="text-[16px] font-semibold">{SECTORS[s.id].name}</p>
              <Delta value={s.ret} d={0} className="text-[13px]" />
            </div>
            <p className="mt-1 line-clamp-2 text-[13px] text-ink2">{SECTORS[s.id].blurb}</p>
            <div className="mt-3 flex items-center gap-1">
              {s.cs.map((c) => (
                <TickerMark key={c.ticker} ticker={c.ticker} size={26} />
              ))}
            </div>
            <p className="mt-3 text-[12px] text-ink2">
              Ø Wachstum <span className="num font-semibold text-ink">{fmtPct(s.growth, 0)}</span> · Börsenwert <span className="num font-semibold text-ink">{fmtBig(s.cap)}</span>
            </p>
          </button>
        ))}
      </div>

      <SectionTitle title="Themen" />
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {THEMES.map((t, i) => (
          <Card key={t.id} className="p-4">
            <div className="mb-3 h-1.5 w-10 rounded-full" style={{ background: ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)"][i] }} />
            <p className="text-[16px] font-semibold">{t.name}</p>
            <p className="mt-1 text-[13px] text-ink2">{t.blurb}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {t.tickers.map((tk) => (
                <Link key={tk} href={`/aktie/${tk}`} className="rounded-full bg-card2 px-2 py-0.5 text-[12px] font-semibold hover:bg-card3">
                  {tk}
                </Link>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <SectionTitle title="Screener" action={<span className="text-[13px] text-ink2">{rows.length} Treffer</span>} />
          <div className="no-scrollbar -mx-1 mb-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {PRESETS.map((x) => (
              <Chip key={x.id} active={preset === x.id} onClick={() => setPreset(x.id)}>
                {x.label}
              </Chip>
            ))}
          </div>
          <p className="mb-3 text-[13px] text-ink2">{p.hint}{sector !== "alle" && ` · Sektor: ${SECTORS[sector].name}`}</p>
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[640px] text-[14px]">
              <thead>
                <tr className="text-left text-[12px] text-ink2">
                  {th("name", "Aktie", false)}
                  {th("growth", "Wachstum")}
                  {th("margin", "EBIT-Marge")}
                  {th("roic", "ROIC")}
                  {th("pe", "KGV")}
                  {th("peg", "PEG")}
                  {th("fair", "Fairer Wert")}
                  <th className="w-10 pb-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((c) => (
                  <tr key={c.ticker}>
                    <td className="px-2 py-2">
                      <Link href={`/aktie/${c.ticker}`} className="flex items-center gap-2.5">
                        <TickerMark ticker={c.ticker} size={30} />
                        <span>
                          <span className="block font-semibold">{c.name}</span>
                          <span className="num text-[12px] text-ink2">{fmtMoney(c.price)}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="num px-2 text-right">{fmtPct(c.m.revenueGrowth, 0)}</td>
                    <td className="num px-2 text-right">{fmtPct(c.m.ebitMargin, 0)}</td>
                    <td className="num px-2 text-right">{fmtPct(c.m.roic, 0)}</td>
                    <td className="num px-2 text-right">{fmtMult(c.m.pe)}</td>
                    <td className="num px-2 text-right">{fmtMult(c.m.peg, 2)}</td>
                    <td className="px-2 text-right"><Delta value={c.m.fairUpside} d={0} /></td>
                    <td className="pl-1"><WatchButton ticker={c.ticker} className="!p-1.5" /></td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={8} className="py-8 text-center text-ink2">Keine Aktie erfüllt alle Filter. Lockere einen Regler.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <SectionTitle title="Filter" />
            <div className="space-y-2">
              <Slider label="Wachstum mindestens" value={minGrowth} min={0} max={0.4} step={0.01} onChange={setMinGrowth} format={(v) => fmtPct(v, 0)} info="revenueGrowth" />
              <Slider label="KGV höchstens" value={maxPe} min={10} max={80} step={1} onChange={setMaxPe} format={(v) => (v >= 80 ? "egal" : fmtMult(v, 0))} info="kgv" />
              <Slider label="ROIC mindestens" value={minRoic} min={0} max={0.5} step={0.01} onChange={setMinRoic} format={(v) => fmtPct(v, 0)} info="roic" />
            </div>
            {plan === "free" && (
              <p className="mt-3 flex items-center gap-2 text-[12px] text-ink2">
                <PlusBadge /> Eigene Screener speichern und Alarme bei neuen Treffern
              </p>
            )}
          </Card>

          <Card>
            <SectionTitle title="Sektor-Radar" action={<Radar size={18} className="text-ink3" />} />
            <p className="-mt-1 text-[14px] font-medium">Cloud-Marktanteile {CLOUD_SHARE.period}</p>
            <ul className="mt-4 space-y-3.5">
              {CLOUD_SHARE.rows.map((r, i) => (
                <li key={r.name}>
                  <div className="mb-1 flex items-center justify-between text-[14px]">
                    <span className="font-medium">{r.ticker ? <Link href={`/aktie/${r.ticker}`} className="hover:text-blue">{r.name}</Link> : r.name}</span>
                    <span className="flex items-center gap-2">
                      {r.prev != null && (
                        <Badge tone={r.share > r.prev ? "green" : "red"}>{fmtPp(r.share - r.prev, 0)}</Badge>
                      )}
                      <span className="num font-semibold">{fmtPct(r.share, 0)}</span>
                    </span>
                  </div>
                  <ShareBar value={r.share / 0.4} color={r.ticker ? ["var(--s2)", "var(--s1)", "var(--s3)"][i] : "var(--ink3)"} />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[12px] text-ink3">Veränderung zum Vorjahr, soweit bekannt. Quelle: {CLOUD_SHARE.source}.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
