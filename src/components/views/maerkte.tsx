"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { getCompanies, type Company } from "@/lib/data/companies";
import { CLOUD_SHARE, MARKET, SECTORS, THEMES, type SectorId } from "@/lib/data/specs";
import { fmtBig, fmtMoney, fmtMult, fmtNum, fmtPct, fmtPp } from "@/lib/format";
import { useStore } from "@/lib/store";
import { FairRange, ShareBar } from "../charts";
import { useValuation, WatchButton } from "../stock";
import { Button, Card, Chip, cx, Delta, PlusBadge, SectionTitle, Slider, SubNav } from "../ui";

// ---------- Sub navigation ----------

const MARKET_NAV = [
  { href: "/maerkte", label: "Überblick" },
  { href: "/maerkte/screener", label: "Screener" },
  { href: "/maerkte/vergleich", label: "Vergleich" },
];

function ActiveMarketsNav() {
  return <SubNav items={MARKET_NAV} active={usePathname()} label="Bereiche von Märkte" />;
}

export function MarketsNav() {
  return (
    <Suspense fallback={<SubNav items={MARKET_NAV} active={null} label="Bereiche von Märkte" />}>
      <ActiveMarketsNav />
    </Suspense>
  );
}

// ---------- Überblick ----------

export function MaerkteView() {
  const all = getCompanies();
  const sectors = useMemo(
    () =>
      (Object.keys(SECTORS) as SectorId[]).map((id) => {
        const cs = all.filter((c) => c.sector === id);
        const avg = (f: (c: Company) => number) => cs.reduce((s, c) => s + f(c), 0) / (cs.length || 1);
        return { id, cs, growth: avg((c) => c.m.revenueGrowth), ret: avg((c) => c.m.ret1y), cap: cs.reduce((s, c) => s + c.m.marketCap, 0) };
      }),
    [all],
  );

  return (
    <div className="space-y-9">
      <section aria-label="Indizes" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {MARKET.map((m) => (
          <div key={m.name} className="card px-4 py-3.5">
            <p className="text-[12.5px] text-ink2">{m.name}</p>
            <p className="num mt-1 text-[20px] font-semibold tracking-[-0.015em]">{m.unit ? `${fmtNum(m.value, 2)} %` : fmtNum(m.value, 0)}</p>
            {m.unit ? (
              <p className="num text-[12.5px] text-ink2">{m.change > 0 ? "+" : "−"}{fmtNum(Math.abs(m.change) * 10000, 0)} Bp. heute</p>
            ) : (
              <p className="text-[12.5px]"><Delta value={m.change} /> <span className="text-ink2">heute</span></p>
            )}
          </div>
        ))}
      </section>

      <section>
        <SectionTitle title="Sektoren" action={<span className="text-[13px] text-ink2">Rendite 1 Jahr, Durchschnitt</span>} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s) => (
            <Link key={s.id} href={`/maerkte/screener?sektor=${s.id}`} className="card group flex flex-col p-4 transition-colors hover:border-line-strong">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[15px] font-semibold">{SECTORS[s.id].name}</p>
                <Delta value={s.ret} d={0} className="text-[13.5px]" />
              </div>
              <p className="mt-1 line-clamp-2 text-[13px] text-ink2">{SECTORS[s.id].blurb}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {s.cs.map((c) => (
                  <span key={c.ticker} className="ticker rounded-[6px] bg-card2 px-1.5 py-0.5 text-[11.5px]">{c.ticker}</span>
                ))}
              </div>
              <div className="mt-auto pt-3.5">
                <div className="flex items-center justify-between border-t border-line pt-3 text-[12.5px] text-ink2">
                  <span>
                    Ø Wachstum <span className="num font-medium text-ink">{fmtPct(s.growth, 0)}</span> · Börsenwert <span className="num font-medium text-ink">{fmtBig(s.cap)}</span>
                  </span>
                  <ChevronRight size={15} className="text-ink2 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionTitle title="Themen" />
          <div className="grid gap-3 sm:grid-cols-2">
            {THEMES.map((t) => (
              <div key={t.id} className="card p-4">
                <p className="text-[15px] font-semibold">{t.name}</p>
                <p className="mt-1 text-[13px] text-ink2">{t.blurb}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {t.tickers.map((tk) => (
                    <Link key={tk} href={`/aktie/${tk}`} className="ticker rounded-[6px] bg-card2 px-1.5 py-0.5 text-[11.5px] transition-colors hover:bg-card3">
                      {tk}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle title="Sektor-Radar" />
          <Card title={`Cloud-Marktanteile ${CLOUD_SHARE.period}`} sub="Weltweite Cloud-Infrastruktur, Veränderung zum Vorjahr">
            <ul className="space-y-4 pt-1">
              {CLOUD_SHARE.rows.map((r, i) => (
                <li key={r.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-[13.5px]">
                    <span className="font-medium">{r.ticker ? <Link href={`/aktie/${r.ticker}`} className="hover:text-blue">{r.name}</Link> : r.name}</span>
                    <span className="flex items-center gap-2">
                      {r.prev != null && <span className={cx("num text-[12px] font-medium", r.share > r.prev ? "text-green" : "text-red")}>{fmtPp(r.share - r.prev, 0)}</span>}
                      <span className="num font-semibold">{fmtPct(r.share, 0)}</span>
                    </span>
                  </div>
                  <ShareBar value={r.share / 0.4} color={r.ticker ? ["var(--s1)", "var(--s2)", "var(--s3)"][i] : "var(--ink3)"} />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[12px] text-ink2">Quelle: {CLOUD_SHARE.source}.</p>
          </Card>
        </section>
      </div>
    </div>
  );
}

// ---------- Screener ----------

type Preset = "alle" | "qualitaet" | "wachstum" | "guenstig" | "dividende";
type SortKey = "name" | "growth" | "margin" | "roic" | "pe" | "peg" | "fair";
type Sort = { k: SortKey; dir: 1 | -1 };

const PRESETS: { id: Preset; label: string; hint: string; f: (c: Company) => boolean }[] = [
  { id: "alle", label: "Alle", hint: "Das gesamte Demo-Universum", f: () => true },
  { id: "qualitaet", label: "Qualität", hint: "ROIC über 20 % und EBIT-Marge über 25 %", f: (c) => (c.m.roic ?? 0) > 0.2 && (c.m.ebitMargin ?? 0) > 0.25 },
  { id: "wachstum", label: "Wachstum", hint: "Umsatzwachstum über 15 %", f: (c) => c.m.revenueGrowth > 0.15 },
  { id: "guenstig", label: "Unter Ø-KGV", hint: "KGV unter dem eigenen 5-Jahres-Schnitt", f: (c) => c.m.pe != null && c.m.pe < c.peMedian5y },
  { id: "dividende", label: "Dividende", hint: "Dividendenrendite ab 0,7 %", f: (c) => c.dividendYield >= 0.007 },
];

function Th({ k, children, right = true, sort, setSort }: { k: SortKey; children: React.ReactNode; right?: boolean; sort: Sort; setSort: (f: (s: Sort) => Sort) => void }) {
  const active = sort.k === k;
  return (
    <th className={right ? "text-right" : undefined} aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
      <button
        onClick={() => setSort((s) => ({ k, dir: s.k === k ? ((-s.dir) as 1 | -1) : k === "name" || k === "pe" || k === "peg" ? 1 : -1 }))}
        className={cx("inline-flex items-center gap-0.5 hover:text-ink", active && "text-ink")}
      >
        {children}
        {active && (sort.dir === 1 ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
      </button>
    </th>
  );
}

function SectorParam({ onSector }: { onSector: (s: SectorId) => void }) {
  const s = useSearchParams().get("sektor");
  useEffect(() => {
    if (s && s in SECTORS) onSector(s as SectorId);
  }, [s, onSector]);
  return null;
}

function FairMini({ c }: { c: Company }) {
  const v = useValuation(c);
  return <FairRange size="sm" price={c.price} fair={v.fair} scenarios={v.scenarios} className="ml-auto" />;
}

export function ScreenerView() {
  const router = useRouter();
  const all = getCompanies();
  const plan = useStore((s) => s.plan);
  const [preset, setPreset] = useState<Preset>("alle");
  const [sector, setSector] = useState<SectorId | "alle">("alle");
  const [minGrowth, setMinGrowth] = useState(0);
  const [maxPe, setMaxPe] = useState(80);
  const [minRoic, setMinRoic] = useState(0);
  const [sort, setSort] = useState<Sort>({ k: "growth", dir: -1 });
  const filtered = minGrowth > 0 || maxPe < 80 || minRoic > 0;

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
      <Suspense fallback={null}>
        <SectorParam onSector={setSector} />
      </Suspense>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {PRESETS.map((x) => (
          <Chip key={x.id} active={preset === x.id} onClick={() => setPreset(x.id)}>
            {x.label}
          </Chip>
        ))}
        <span className="mx-1 hidden h-5 w-px bg-line-strong sm:block" />
        <label className="relative">
          <span className="sr-only">Sektor</span>
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value as SectorId | "alle")}
            className={cx("h-8 appearance-none rounded-full pl-3 pr-8 text-[13px] font-medium outline-none", sector === "alle" ? "bg-card2 text-ink" : "bg-ink text-bg")}
          >
            <option value="alle">Alle Sektoren</option>
            {(Object.keys(SECTORS) as SectorId[]).map((s) => (
              <option key={s} value={s}>{SECTORS[s].name}</option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 opacity-70" />
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <Card flush title={`${rows.length} ${rows.length === 1 ? "Aktie" : "Aktien"}`} sub={`${p.hint}${sector !== "alle" ? ` · ${SECTORS[sector].name}` : ""}`}>
          <div className="thin-scrollbar overflow-x-auto">
            <table className="data-table min-w-[820px]">
              <thead>
                <tr>
                  {th("name", "Aktie", false)}
                  {th("growth", "Wachstum")}
                  {th("margin", "EBIT-Marge")}
                  {th("roic", "ROIC")}
                  {th("pe", "KGV")}
                  {th("peg", "PEG")}
                  {th("fair", "Fair vs. Kurs")}
                  <th className="text-right">Bewertungsband</th>
                  <th className="w-[44px]" />
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.ticker} className="row-link" onClick={() => router.push(`/aktie/${c.ticker}`)}>
                    <td>
                      <Link href={`/aktie/${c.ticker}`} onClick={(e) => e.stopPropagation()} className="block">
                        <span className="ticker block text-[13.5px]">{c.ticker}</span>
                        <span className="block whitespace-nowrap text-[12.5px] text-ink2">{c.name} · <span className="num">{fmtMoney(c.price)}</span></span>
                      </Link>
                    </td>
                    <td className="num text-right">{fmtPct(c.m.revenueGrowth, 0)}</td>
                    <td className="num text-right">{fmtPct(c.m.ebitMargin, 0)}</td>
                    <td className="num text-right">{fmtPct(c.m.roic, 0)}</td>
                    <td className="num text-right">{fmtMult(c.m.pe)}</td>
                    <td className="num text-right">{fmtMult(c.m.peg, 2)}</td>
                    <td className="text-right"><Delta value={c.m.fairUpside} d={0} /></td>
                    <td><FairMini c={c} /></td>
                    <td className="text-right"><WatchButton ticker={c.ticker} /></td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={9} className="py-10 text-center text-ink2">Keine Aktie erfüllt alle Filter. Lockere einen Regler.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card title="Filter" action={filtered ? <Button variant="ghost" size="sm" onClick={() => { setMinGrowth(0); setMaxPe(80); setMinRoic(0); }}><RotateCcw size={13} />Zurücksetzen</Button> : null}>
            <div className="space-y-1">
              <Slider label="Wachstum mindestens" value={minGrowth} min={0} max={0.4} step={0.01} onChange={setMinGrowth} format={(v) => fmtPct(v, 0)} info="revenueGrowth" />
              <Slider label="KGV höchstens" value={maxPe} min={10} max={80} step={1} onChange={setMaxPe} format={(v) => (v >= 80 ? "egal" : fmtMult(v, 0))} info="kgv" />
              <Slider label="ROIC mindestens" value={minRoic} min={0} max={0.5} step={0.01} onChange={setMinRoic} format={(v) => fmtPct(v, 0)} info="roic" />
            </div>
          </Card>
          {plan === "free" && (
            <p className="flex items-start gap-2 px-1 text-[12.5px] leading-snug text-ink2">
              <PlusBadge /> Eigene Screener speichern und benachrichtigt werden, wenn neue Aktien die Kriterien erfüllen.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
