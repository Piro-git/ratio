"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { CalendarClock, Columns2, Pencil, Plus, Scale, Search, Sparkles, Target, Trash, TrendingUp, X } from "lucide-react";
import { getCompanies, getCompany, type Company } from "@/lib/data/companies";
import { upcoming, KIND_LABEL } from "@/lib/data/events";
import { NEWS, IMPACT_LABEL } from "@/lib/data/news";
import { SECTORS, type SectorId } from "@/lib/data/specs";
import { DEMO_TODAY, daysBetween, fmtAgo, fmtDate, fmtDateLong, fmtMoney, fmtMult, fmtNum, fmtPct, inDays, monthShort } from "@/lib/format";
import { FREE_LIMITS, useStore, type Position } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Donut, FairRange, LineChart } from "../charts";
import { portfolioSeries, thin, useValuation, WatchButton } from "../stock";
import { Button, Card, cx, Delta, EmptyState, PageHeader, Segmented, Sheet, Signal, Stat, TextLink, UpgradeHint } from "../ui";

type PRange = "1M" | "6M" | "1J";
const PDAYS: Record<PRange, number> = { "1M": 21, "6M": 126, "1J": 252 };
const ALLOC_COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--ink3)", "var(--ink2)"];

export function UebersichtView() {
  const watchlist = useStore((s) => s.watchlist);
  const positions = useStore((s) => s.positions);
  const [edit, setEdit] = useState<Position | "new" | null>(null);
  const mine = new Set([...watchlist, ...positions.map((p) => p.ticker)]);

  return (
    <>
      <PageHeader
        eyebrow={fmtDateLong(DEMO_TODAY)}
        title="Übersicht"
        action={
          <Button variant="outline" size="sm" onClick={() => setEdit("new")}>
            <Plus size={15} strokeWidth={2.2} /> Position
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <PortfolioHero className="lg:col-span-2" />
        <Today mine={mine} />
        <Holdings className="lg:col-span-3" onEdit={setEdit} />
        <Allocation />
        <DepotMetrics className="lg:col-span-2" />
        <RelevantNews mine={mine} className="lg:col-span-2" />
        <Upcoming mine={mine} />
      </div>

      <PositionSheet edit={edit} onClose={() => setEdit(null)} />
    </>
  );
}

// ---------- Portfolio value ----------

function usePortfolio() {
  const positions = useStore((s) => s.positions);
  return useMemo(() => {
    const rows = positions
      .map((p) => ({ p, c: getCompany(p.ticker) }))
      .filter((r): r is { p: Position; c: Company } => !!r.c)
      .map(({ p, c }) => ({ p, c, value: c.price * p.shares, cost: p.cost * p.shares }))
      .sort((a, b) => b.value - a.value);
    const value = rows.reduce((s, r) => s + r.value, 0);
    const cost = rows.reduce((s, r) => s + r.cost, 0);
    const prev = rows.reduce((s, r) => s + (r.c.price / (1 + r.c.change1d)) * r.p.shares, 0);
    return { rows, value, cost, dayAbs: value - prev, day: prev ? value / prev - 1 : 0, total: cost ? value / cost - 1 : 0 };
  }, [positions]);
}

function PortfolioHero({ className }: { className?: string }) {
  const positions = useStore((s) => s.positions);
  const pf = usePortfolio();
  const [range, setRange] = useState<PRange>("1M");
  const series = useMemo(() => portfolioSeries(getCompanies(), positions, PDAYS[range]), [positions, range]);
  const up = (series.values.at(-1) ?? 0) >= (series.values[0] ?? 0);
  const rangeChange = series.values[0] ? (series.values.at(-1) ?? 0) / series.values[0] - 1 : 0;

  if (positions.length === 0) {
    return (
      <Card className={className}>
        <EmptyState title="Noch keine Positionen" text="Trag deine Käufe ein, um Depotwert, Gewinn und Aufteilung zu sehen. Ratio verwaltet kein Geld." />
      </Card>
    );
  }

  return (
    <Card className={cx("pb-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-ink2">Depotwert</p>
          <p className="num mt-1 text-[40px] font-semibold leading-none tracking-[-0.03em]">{fmtMoney(pf.value, 0)}</p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[13.5px]">
            <span>
              <Delta value={pf.day} /> <span className="num text-ink2">{pf.dayAbs >= 0 ? "+" : "−"}{fmtNum(Math.abs(pf.dayAbs), 0)} $ heute</span>
            </span>
            <span>
              <Delta value={pf.total} d={1} /> <span className="text-ink2">seit Kauf</span>
            </span>
            <span>
              <Delta value={rangeChange} d={1} /> <span className="text-ink2">in {range}</span>
            </span>
          </p>
        </div>
        <Segmented size="sm" options={[{ value: "1M", label: "1M" }, { value: "6M", label: "6M" }, { value: "1J", label: "1J" }]} value={range} onChange={setRange} label="Zeitraum" />
      </div>
      <div className="mt-5">
        <LineChart
          labels={thin(series.labels)}
          series={[{ name: "Depotwert", color: up ? "var(--green-fill)" : "var(--red-fill)", values: thin(series.values) }]}
          height={200}
          format={(v) => fmtMoney(v, 0)}
          labelFormat={(l) => fmtDate(l)}
          legend="hover"
        />
      </div>
    </Card>
  );
}

// ---------- What matters today (briefing and signals in one list) ----------

function Today({ mine }: { mine: Set<string> }) {
  const openAsk = useUI((s) => s.openAsk);
  const theses = useStore((s) => s.theses);
  const items = (() => {
    const out: { key: string; icon: ReactNode; text: ReactNode; href: string }[] = [];
    const cs = [...mine].map((t) => getCompany(t)).filter((c): c is Company => !!c);
    const best = [...cs].sort((a, b) => b.change1d - a.change1d)[0];
    const worst = [...cs].sort((a, b) => a.change1d - b.change1d)[0];
    if (best && best.change1d > 0) {
      out.push({ key: "best", icon: <TrendingUp size={15} />, href: `/aktie/${best.ticker}`, text: <><b className="font-semibold">{best.name}</b> ist mit <Delta value={best.change1d} /> heute deine stärkste Aktie.</> });
    }
    if (worst && worst.change1d <= -0.01) {
      out.push({ key: "worst", icon: <TrendingUp size={15} className="rotate-180" />, href: `/aktie/${worst.ticker}`, text: <><b className="font-semibold">{worst.name}</b> gibt heute <Delta value={worst.change1d} /> nach.</> });
    }
    const tn = NEWS.find((n) => n.thesis && mine.has(n.tickers[0]));
    if (tn) {
      out.push({ key: "thesis", icon: <Target size={15} />, href: `/aktie/${tn.tickers[0]}/news`, text: <>{tn.title}. Das <b className="font-semibold">{tn.thesis!.relation}</b> deine These zu {getCompany(tn.tickers[0])?.name}.</> });
    }
    const next = cs.map((c) => ({ c, d: daysBetween(DEMO_TODAY, c.nextEarnings) })).filter((x) => x.d >= 0).sort((a, b) => a.d - b.d)[0];
    if (next && next.d <= 60) {
      out.push({ key: "earn", icon: <CalendarClock size={15} />, href: `/aktie/${next.c.ticker}/these`, text: <><b className="font-semibold">{next.c.name}</b> legt {inDays(next.d)} Zahlen vor ({fmtDate(next.c.nextEarnings, false)}). {theses[next.c.ticker] ? "Deine Checkliste ist bereit." : "Leg vorher fest, woran du sie misst."}</> });
    }
    const gap = cs.filter((c) => c.m.fairUpside > 0.25).sort((a, b) => b.m.fairUpside - a.m.fairUpside)[0];
    if (gap) {
      out.push({ key: "gap", icon: <Scale size={15} />, href: `/aktie/${gap.ticker}/bewertung`, text: <>Bei <b className="font-semibold">{gap.name}</b> liegt der faire Wert aus EPS × Ø-KGV {fmtPct(gap.m.fairUpside, 0)} über dem Kurs. Prüf, ob die Annahmen tragen.</> });
    }
    return out.slice(0, 4);
  })();

  return (
    <Card title="Heute wichtig" sub="Aus deinem Depot und deiner Watchlist" className="lg:row-span-1">
      <ul className="-mx-2 space-y-0.5">
        {items.map((it) => (
          <li key={it.key}>
            <Link href={it.href} className="flex gap-3 rounded-[12px] px-2 py-2 text-[13.5px] leading-snug transition-colors hover:bg-card2">
              <span className="mt-px flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-card2 text-ink2">{it.icon}</span>
              <span className="pt-1">{it.text}</span>
            </Link>
          </li>
        ))}
        {items.length === 0 && <li className="px-2 py-4 text-[14px] text-ink2">Heute keine besonderen Ereignisse bei deinen Aktien.</li>}
      </ul>
      <button onClick={() => openAsk("Was gibt es Neues bei Alphabet?")} className="mt-3 flex items-center gap-1.5 text-[13px] font-medium text-blue hover:underline">
        <Sparkles size={14} /> Mit Frag Ratio vertiefen
      </button>
    </Card>
  );
}

// ---------- Holdings: Depot and Watchlist in one table ----------

function FairCell({ c }: { c: Company }) {
  const v = useValuation(c);
  return <FairRange size="sm" price={c.price} fair={v.fair} scenarios={v.scenarios} className="ml-auto" />;
}

function Holdings({ className, onEdit }: { className?: string; onEdit: (p: Position) => void }) {
  const router = useRouter();
  const watchlist = useStore((s) => s.watchlist);
  const positions = useStore((s) => s.positions);
  const plan = useStore((s) => s.plan);
  const removePosition = useStore((s) => s.removePosition);
  const toggle = useStore((s) => s.toggleWatch);
  const setCompare = useStore((s) => s.setCompare);
  const pf = usePortfolio();
  const [tab, setTab] = useState<"depot" | "watchlist">("depot");
  const [adding, setAdding] = useState(false);
  const watched = watchlist.map((t) => getCompany(t)).filter((c): c is Company => !!c);

  const compareWatchlist = () => {
    const max = plan === "free" ? FREE_LIMITS.compare : 4;
    setCompare(watchlist.slice(0, max));
    router.push("/maerkte/vergleich");
  };

  return (
    <Card
      flush
      className={className}
      title={
        <Segmented
          options={[
            { value: "depot", label: <>Depot <span className="num text-ink2">{positions.length}</span></> },
            { value: "watchlist", label: <>Watchlist <span className="num text-ink2">{watchlist.length}</span></> },
          ]}
          value={tab}
          onChange={setTab}
          label="Liste"
        />
      }
      action={
        tab === "watchlist" ? (
          <>
            {watchlist.length >= 2 && (
              <Button variant="secondary" size="sm" onClick={compareWatchlist}>
                <Columns2 size={14} /> Vergleichen
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setAdding(true)}>
              <Plus size={14} strokeWidth={2.2} /> Hinzufügen
            </Button>
          </>
        ) : null
      }
    >
      <div className="thin-scrollbar overflow-x-auto">
        {tab === "depot" ? (
          pf.rows.length === 0 ? (
            <EmptyState title="Noch keine Positionen" text="Füge über „Position“ oben deine Käufe hinzu." />
          ) : (
            <table className="data-table min-w-[820px]">
              <thead>
                <tr>
                  <th>Aktie</th>
                  <th className="text-right">Kurs</th>
                  <th className="text-right">Heute</th>
                  <th className="text-right">Stück</th>
                  <th className="text-right">Wert</th>
                  <th className="text-right">Rendite</th>
                  <th className="text-right">Anteil</th>
                  <th className="text-right">Bewertungsband</th>
                  <th className="w-[76px]" />
                </tr>
              </thead>
              <tbody>
                {pf.rows.map((r) => (
                  <tr key={r.c.ticker} className="row-link group" onClick={() => router.push(`/aktie/${r.c.ticker}`)}>
                    <td>
                      <Link href={`/aktie/${r.c.ticker}`} onClick={(e) => e.stopPropagation()} className="block">
                        <span className="ticker block text-[13.5px]">{r.c.ticker}</span>
                        <span className="block text-[12.5px] text-ink2">{r.c.name}</span>
                      </Link>
                    </td>
                    <td className="num text-right">{fmtMoney(r.c.price)}</td>
                    <td className="text-right"><Delta value={r.c.change1d} /></td>
                    <td className="num text-right text-ink2">{fmtNum(r.p.shares, r.p.shares % 1 ? 2 : 0)}</td>
                    <td className="num text-right font-medium">{fmtMoney(r.value, 0)}</td>
                    <td className="text-right"><Delta value={r.value / r.cost - 1} d={1} /></td>
                    <td className="num text-right text-ink2">{fmtPct(r.value / pf.value, 0)}</td>
                    <td><FairCell c={r.c} /></td>
                    <td className="text-right">
                      <span className="inline-flex opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        <button onClick={(e) => { e.stopPropagation(); onEdit(r.p); }} aria-label={`${r.c.ticker} bearbeiten`} className="flex h-7 w-7 items-center justify-center rounded-full text-ink2 hover:bg-card2 hover:text-ink"><Pencil size={14} /></button>
                        <button onClick={(e) => { e.stopPropagation(); removePosition(r.c.ticker); }} aria-label={`${r.c.ticker} entfernen`} className="flex h-7 w-7 items-center justify-center rounded-full text-ink2 hover:bg-red/10 hover:text-red"><Trash size={14} /></button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : watched.length === 0 ? (
          <EmptyState title="Deine Watchlist ist leer" text="Markiere Aktien mit dem Stern, um sie hier zu verfolgen." action={<Button size="sm" onClick={() => setAdding(true)}>Aktien hinzufügen</Button>} />
        ) : (
          <table className="data-table min-w-[820px]">
            <thead>
              <tr>
                <th>Aktie</th>
                <th className="text-right">Kurs</th>
                <th className="text-right">Heute</th>
                <th className="text-right">KGV</th>
                <th className="text-right">Fairer Wert</th>
                <th className="text-right">Nächste Zahlen</th>
                <th className="text-right">Bewertungsband</th>
                <th className="w-[52px]" />
              </tr>
            </thead>
            <tbody>
              {watched.map((c) => {
                const d = daysBetween(DEMO_TODAY, c.nextEarnings);
                return (
                  <tr key={c.ticker} className="row-link group" onClick={() => router.push(`/aktie/${c.ticker}`)}>
                    <td>
                      <Link href={`/aktie/${c.ticker}`} onClick={(e) => e.stopPropagation()} className="block">
                        <span className="ticker block text-[13.5px]">{c.ticker}</span>
                        <span className="block text-[12.5px] text-ink2">{c.name}</span>
                      </Link>
                    </td>
                    <td className="num text-right">{fmtMoney(c.price)}</td>
                    <td className="text-right"><Delta value={c.change1d} /></td>
                    <td className="num text-right">{fmtMult(c.m.pe)}</td>
                    <td className="text-right">
                      <span className="num">{fmtMoney(c.m.fairValue, 0)}</span> <Delta value={c.m.fairUpside} d={0} className="text-[12.5px]" />
                    </td>
                    <td className="text-right">
                      <span className="num">{fmtDate(c.nextEarnings, false)}</span>
                      <span className={cx("block text-[12px]", d <= 14 ? "font-medium text-blue" : "text-ink2")}>{inDays(d)}</span>
                    </td>
                    <td><FairCell c={c} /></td>
                    <td className="text-right">
                      <button onClick={(e) => { e.stopPropagation(); toggle(c.ticker); }} aria-label={`${c.ticker} von der Watchlist entfernen`} className="flex h-7 w-7 items-center justify-center rounded-full text-ink2 opacity-0 transition-opacity hover:bg-card2 hover:text-ink focus:opacity-100 group-hover:opacity-100">
                        <X size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-5 py-3 text-[12px] text-ink2">
        <span className="font-medium text-ink">Bewertungsband</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ink" /> Kurs</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-[2px] rounded-full bg-blue" /> Fairer Wert (EPS × Ø-KGV)</span>
        <span className="flex items-center gap-1.5"><span className="h-[5px] w-4 rounded-full bg-ink2" /> Base-Szenario</span>
        <span className="flex items-center gap-1.5"><span className="h-[3px] w-4 rounded-full bg-card3" /> Bear bis Bull</span>
      </div>
      <AddToWatchlist open={adding} onClose={() => setAdding(false)} />
    </Card>
  );
}

function AddToWatchlist({ open, onClose }: { open: boolean; onClose: () => void }) {
  const watchlist = useStore((s) => s.watchlist);
  const plan = useStore((s) => s.plan);
  const [q, setQ] = useState("");
  const atLimit = plan === "free" && watchlist.length >= FREE_LIMITS.watchlist;
  const candidates = getCompanies().filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()) || c.ticker.toLowerCase().startsWith(q.toLowerCase()));
  return (
    <Sheet open={open} onClose={onClose} title="Watchlist bearbeiten">
      {atLimit && <div className="mb-3"><UpgradeHint text={`Free: bis zu ${FREE_LIMITS.watchlist} Aktien. Mit Plus unbegrenzt.`} compact /></div>}
      <div className="flex items-center gap-2 rounded-[12px] bg-card2 px-3 focus-within:ring-2 focus-within:ring-blue">
        <Search size={15} className="text-ink2" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name oder Ticker" aria-label="Aktie suchen" className="h-10 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink2" />
      </div>
      <ul className="-mx-2 mt-2">
        {candidates.map((c) => (
          <li key={c.ticker} className="flex items-center gap-3 rounded-[12px] px-2 py-2 hover:bg-card2">
            <span className="ticker w-14 text-[13px]">{c.ticker}</span>
            <span className="flex-1 truncate text-[14px]">{c.name}</span>
            <WatchButton ticker={c.ticker} />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

// ---------- Allocation and depot metrics ----------

function Allocation() {
  const pf = usePortfolio();
  const [by, setBy] = useState<"position" | "sektor">("position");
  if (!pf.rows.length) return null;
  const parts =
    by === "position"
      ? pf.rows.map((r, i) => ({ label: r.c.ticker, value: r.value, color: ALLOC_COLORS[i % ALLOC_COLORS.length] }))
      : [...pf.rows.reduce((m, r) => m.set(r.c.sector, (m.get(r.c.sector) ?? 0) + r.value), new Map<SectorId, number>()).entries()]
          .sort((a, b) => b[1] - a[1])
          .map(([k, v], i) => ({ label: SECTORS[k].name, value: v, color: ALLOC_COLORS[i % ALLOC_COLORS.length] }));
  const top = pf.rows[0];
  return (
    <Card title="Aufteilung" action={<Segmented size="sm" options={[{ value: "position", label: "Aktien" }, { value: "sektor", label: "Sektoren" }]} value={by} onChange={setBy} label="Aufteilung nach" />}>
      <div className="flex items-center gap-5">
        <Donut parts={parts} size={124} thickness={12} center={<span className="num text-[13px] font-semibold">{parts.length}</span>} />
        <ul className="min-w-0 flex-1 space-y-1.5">
          {parts.map((p) => (
            <li key={p.label} className="flex items-center gap-2 text-[13px]">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: p.color }} />
              <span className={cx("flex-1 truncate", by === "position" && "ticker")}>{p.label}</span>
              <span className="num text-ink2">{fmtPct(p.value / pf.value, 0)}</span>
            </li>
          ))}
        </ul>
      </div>
      {top && top.value / pf.value > 0.3 && (
        <p className="mt-4 border-t border-line pt-3 text-[13px] leading-snug text-ink2">
          <b className="font-semibold text-ink">{top.c.name}</b> macht {fmtPct(top.value / pf.value, 0)} deines Depots aus. Eine einzelne Aktie trägt damit viel Risiko.
        </p>
      )}
    </Card>
  );
}

function DepotMetrics({ className }: { className?: string }) {
  const pf = usePortfolio();
  if (!pf.rows.length) return null;
  const w = (f: (c: Company) => number | null) => {
    let sum = 0;
    let wsum = 0;
    pf.rows.forEach((r) => {
      const v = f(r.c);
      if (v != null && Number.isFinite(v)) {
        sum += v * r.value;
        wsum += r.value;
      }
    });
    return wsum ? sum / wsum : null;
  };
  const dividends = pf.rows.reduce((s, r) => s + r.value * r.c.dividendYield, 0);
  return (
    <Card title="Dein Depot in Kennzahlen" sub="Gewichtet nach Positionsgröße: welche Art von Unternehmen du insgesamt besitzt." className={className}>
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 pt-2 sm:grid-cols-4">
        <Stat label="Investiert" value={fmtMoney(pf.cost, 0)} sub={<><Delta value={pf.total} d={1} /> Rendite</>} />
        <Stat label="Umsatzwachstum" value={fmtPct(w((c) => c.m.revenueGrowth))} info="revenueGrowth" />
        <Stat label="EBIT-Marge" value={fmtPct(w((c) => c.m.ebitMargin))} info="ebitMargin" />
        <Stat label="ROIC" value={fmtPct(w((c) => c.m.roic), 0)} info="roic" />
        <Stat label="KGV" value={fmtMult(w((c) => c.m.pe))} info="kgv" />
        <Stat label="Beta" value={fmtNum(w((c) => c.beta), 2)} info="beta" />
        <Stat label="Dividenden p. a." value={fmtMoney(dividends, 0)} sub={`${fmtPct(pf.value ? dividends / pf.value : 0, 2)} Rendite`} info="dividendYield" />
        <Stat label="Positionen" value={fmtNum(pf.rows.length, 0)} sub={`in ${new Set(pf.rows.map((r) => r.c.sector)).size} Sektoren`} />
      </div>
    </Card>
  );
}

// ---------- News and dates for my stocks ----------

function RelevantNews({ mine, className }: { mine: Set<string>; className?: string }) {
  const items = NEWS.filter((n) => n.tickers.some((t) => mine.has(t)) || n.sector === "makro").slice(0, 4);
  return (
    <Card title="Neuigkeiten zu deinen Aktien" action={<TextLink href="/news">Alle News</TextLink>} className={className}>
      <ul className="-mx-2">
        {items.map((n) => (
          <li key={n.id}>
            <Link href={n.tickers[0] ? `/aktie/${n.tickers[0]}/news` : "/news"} className="group block rounded-[12px] px-2 py-2.5 transition-colors hover:bg-card2">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-ink2">
                {n.tickers.slice(0, 3).map((t) => (
                  <span key={t} className="ticker text-[11.5px] text-ink">{t}</span>
                ))}
                {n.sector === "makro" && <span className="font-medium text-ink">Makro</span>}
                <Signal tone={n.impact === "pos" ? "green" : n.impact === "neg" ? "red" : "orange"}>{IMPACT_LABEL[n.impact]}</Signal>
                <span>{fmtAgo(n.hoursAgo)}</span>
              </div>
              <p className="mt-1 text-[14.5px] font-semibold leading-snug">{n.title}</p>
              <p className="mt-0.5 line-clamp-1 text-[13px] text-ink2">{n.why}</p>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Upcoming({ mine }: { mine: Set<string> }) {
  const events = upcoming((e) => !e.ticker || mine.has(e.ticker), 6);
  return (
    <Card title="Termine" action={<TextLink href="/news#kalender">Kalender</TextLink>}>
      <ul className="space-y-1">
        {events.map((e) => (
          <li key={e.id} className="flex items-center gap-3 py-1.5">
            <span className="flex w-10 shrink-0 flex-col items-center rounded-[10px] border border-line py-1">
              <span className="text-[10px] font-medium uppercase text-ink2">{monthShort(e.date)}</span>
              <span className="num text-[15px] font-semibold leading-tight">{fmtDate(e.date, false).split(".")[0]}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-medium">{e.title}</span>
              <span className="block truncate text-[12px] text-ink2">
                {KIND_LABEL[e.kind]} · {e.dateLabel ?? inDays(daysBetween(DEMO_TODAY, e.date))}
                {e.tentative && " · voraussichtlich"}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ---------- Add or edit a position ----------

export function PositionSheet({ edit, onClose }: { edit: Position | "new" | null; onClose: () => void }) {
  const setPosition = useStore((s) => s.setPosition);
  const positions = useStore((s) => s.positions);
  const toast = useUI((s) => s.showToast);
  const isNew = edit === "new";
  const initial = edit && edit !== "new" ? edit : null;
  const free = getCompanies().filter((c) => (isNew ? !positions.some((p) => p.ticker === c.ticker) : true));
  const [ticker, setTicker] = useState<string>("");
  const [shares, setShares] = useState("");
  const [cost, setCost] = useState("");
  const [key, setKey] = useState<string | null>(null);

  // reset the form whenever a different position is opened
  const k = edit === null ? null : isNew ? "new" : initial!.ticker;
  if (k !== key) {
    setKey(k);
    setTicker(initial?.ticker ?? free[0]?.ticker ?? "");
    setShares(initial ? String(initial.shares).replace(".", ",") : "10");
    setCost(initial ? String(initial.cost).replace(".", ",") : String(free[0]?.price ?? "").replace(".", ","));
  }

  const num = (s: string) => Number(s.replace(/\./g, "").replace(",", "."));
  const valid = ticker && num(shares) > 0 && num(cost) > 0;
  const field = "mt-1.5 h-11 w-full rounded-[12px] border border-line-strong bg-card px-3 text-[16px] outline-none transition-colors focus:border-blue";

  return (
    <Sheet open={edit !== null} onClose={onClose} title={isNew ? "Position hinzufügen" : "Position bearbeiten"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          setPosition({ ticker, shares: num(shares), cost: num(cost) });
          toast(isNew ? `${ticker} hinzugefügt` : `${ticker} aktualisiert`);
          onClose();
        }}
      >
        <label className="block">
          <span className="text-[13px] font-medium text-ink2">Aktie</span>
          <select
            value={ticker}
            disabled={!isNew}
            onChange={(e) => {
              setTicker(e.target.value);
              const c = getCompany(e.target.value);
              if (c) setCost(String(c.price).replace(".", ","));
            }}
            className={cx(field, "disabled:opacity-60")}
          >
            {free.map((c) => (
              <option key={c.ticker} value={c.ticker}>
                {c.name} ({c.ticker})
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[13px] font-medium text-ink2">Stückzahl</span>
            <input inputMode="decimal" value={shares} onChange={(e) => setShares(e.target.value)} className={cx("num", field)} />
          </label>
          <label className="block">
            <span className="text-[13px] font-medium text-ink2">Ø Kaufkurs in $</span>
            <input inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} className={cx("num", field)} />
          </label>
        </div>
        <p className="text-[13px] text-ink2">
          {valid ? (
            <>Investiert: <span className="num font-medium text-ink">{fmtMoney(num(shares) * num(cost), 0)}</span></>
          ) : (
            "Gib eine Stückzahl und einen Kaufkurs über null ein."
          )}
        </p>
        <Button type="submit" disabled={!valid} className="w-full">
          {isNew ? "Position hinzufügen" : "Änderungen sichern"}
        </Button>
      </form>
    </Sheet>
  );
}
