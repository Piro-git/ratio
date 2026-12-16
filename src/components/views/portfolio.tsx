"use client";

import Link from "next/link";
import { useState } from "react";
import { Pencil, Plus, Search, Trash, X } from "lucide-react";
import { getCompanies, getCompany, type Company } from "@/lib/data/companies";
import { SECTORS, type SectorId } from "@/lib/data/specs";
import { DEMO_TODAY, daysBetween, fmtDate, fmtMoney, fmtMult, fmtNum, fmtPct, inDays } from "@/lib/format";
import { FREE_LIMITS, useStore, type Position } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Donut } from "../charts";
import { CompanyRow } from "../stock";
import { Button, Card, Chip, cx, Delta, EmptyState, PageHeader, SectionTitle, Segmented, Sheet, Stat, TickerMark, UpgradeHint } from "../ui";

type Tab = "watchlist" | "portfolio";

const DONUT_COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "#bf5af2", "#ff375f", "#8e8e93"];

export function PortfolioView() {
  const [tab, setTab] = useState<Tab>("portfolio");
  return (
    <>
      <PageHeader
        title="Portfolio"
        sub="Deine Positionen und die Aktien, die du beobachtest. Ratio verwaltet kein Geld, du trägst Käufe selbst ein."
        action={<Segmented options={[{ value: "portfolio", label: "Portfolio" }, { value: "watchlist", label: "Watchlist" }]} value={tab} onChange={setTab} label="Ansicht" />}
      />
      {tab === "portfolio" ? <Positions /> : <Watchlist />}
    </>
  );
}

function Positions() {
  const positions = useStore((s) => s.positions);
  const removePosition = useStore((s) => s.removePosition);
  const [edit, setEdit] = useState<Position | "new" | null>(null);
  const [by, setBy] = useState<"position" | "sektor">("position");

  const rows = positions
    .map((p) => ({ p, c: getCompany(p.ticker) }))
    .filter((r): r is { p: Position; c: Company } => !!r.c)
    .map(({ p, c }) => ({ p, c, value: c.price * p.shares, cost: p.cost * p.shares }));
  const total = rows.reduce((s, r) => s + r.value, 0);
  const invested = rows.reduce((s, r) => s + r.cost, 0);
  const prev = rows.reduce((s, r) => s + (r.c.price / (1 + r.c.change1d)) * r.p.shares, 0);
  const sorted = [...rows].sort((a, b) => b.value - a.value);

  const parts = (() => {
    if (by === "position") return sorted.map((r, i) => ({ label: r.c.ticker, value: r.value, color: DONUT_COLORS[i % DONUT_COLORS.length] }));
    const m = new Map<SectorId, number>();
    rows.forEach((r) => m.set(r.c.sector, (m.get(r.c.sector) ?? 0) + r.value));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, v], i) => ({ label: SECTORS[k].name, value: v, color: DONUT_COLORS[i % DONUT_COLORS.length] }));
  })();

  const w = (f: (c: Company) => number | null) => {
    let sum = 0;
    let wsum = 0;
    rows.forEach((r) => {
      const v = f(r.c);
      if (v != null && Number.isFinite(v)) {
        sum += v * r.value;
        wsum += r.value;
      }
    });
    return wsum ? sum / wsum : null;
  };
  const dividends = rows.reduce((s, r) => s + r.value * r.c.dividendYield, 0);
  const top = sorted[0];

  if (rows.length === 0) {
    return (
      <Card>
        <EmptyState title="Noch keine Positionen" text="Trag deine Käufe ein, um Wert, Gewinn und Aufteilung zu sehen." action={<Button onClick={() => setEdit("new")}><Plus size={17} />Position hinzufügen</Button>} />
        <PositionSheet edit={edit} onClose={() => setEdit(null)} />
      </Card>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-3">
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          <Stat label="Depotwert" value={fmtMoney(total, 0)} sub={<>heute <Delta value={prev ? total / prev - 1 : 0} /></>} />
          <Stat label="Investiert" value={fmtMoney(invested, 0)} />
          <Stat label="Gewinn / Verlust" value={<span className={total >= invested ? "text-green" : "text-red"}>{total >= invested ? "+" : "−"}{fmtNum(Math.abs(total - invested), 0)} $</span>} sub={<Delta value={invested ? total / invested - 1 : 0} />} />
          <Stat label="Dividenden p. a. (geschätzt)" value={fmtMoney(dividends, 0)} sub={`${fmtPct(total ? dividends / total : 0, 2)} Rendite`} />
        </div>
      </Card>

      <Card className="lg:col-span-2">
        <SectionTitle title="Positionen" action={<Button size="sm" onClick={() => setEdit("new")}><Plus size={15} />Hinzufügen</Button>} />
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full min-w-[560px] text-[14px]">
            <thead>
              <tr className="text-left text-[12px] text-ink2">
                <th className="px-2 pb-2 font-medium">Aktie</th>
                <th className="px-2 pb-2 text-right font-medium">Stück</th>
                <th className="px-2 pb-2 text-right font-medium">Kaufkurs</th>
                <th className="px-2 pb-2 text-right font-medium">Wert</th>
                <th className="px-2 pb-2 text-right font-medium">Gewinn</th>
                <th className="px-2 pb-2 text-right font-medium">Anteil</th>
                <th className="w-16 px-2 pb-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sorted.map((r) => (
                <tr key={r.c.ticker} className="group">
                  <td className="px-2 py-2.5">
                    <Link href={`/aktie/${r.c.ticker}`} className="flex items-center gap-2.5">
                      <TickerMark ticker={r.c.ticker} size={32} />
                      <span>
                        <span className="block font-semibold">{r.c.name}</span>
                        <span className="num text-[12px] text-ink2">{fmtMoney(r.c.price)} · <Delta value={r.c.change1d} /></span>
                      </span>
                    </Link>
                  </td>
                  <td className="num px-2 text-right">{fmtNum(r.p.shares, r.p.shares % 1 ? 2 : 0)}</td>
                  <td className="num px-2 text-right">{fmtMoney(r.p.cost)}</td>
                  <td className="num px-2 text-right font-medium">{fmtMoney(r.value, 0)}</td>
                  <td className="px-2 text-right"><Delta value={r.value / r.cost - 1} d={1} /></td>
                  <td className="num px-2 text-right text-ink2">{fmtPct(r.value / total, 0)}</td>
                  <td className="px-2 text-right">
                    <span className="inline-flex gap-0.5 opacity-60 group-hover:opacity-100">
                      <button onClick={() => setEdit(r.p)} aria-label={`${r.c.ticker} bearbeiten`} className="rounded-full p-1.5 hover:bg-card2"><Pencil size={15} /></button>
                      <button onClick={() => removePosition(r.c.ticker)} aria-label={`${r.c.ticker} entfernen`} className="rounded-full p-1.5 text-red hover:bg-red/10"><Trash size={15} /></button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <SectionTitle title="Aufteilung" />
        <Segmented size="sm" options={[{ value: "position", label: "Positionen" }, { value: "sektor", label: "Sektoren" }]} value={by} onChange={setBy} className="mb-4" label="Aufteilung nach" />
        <div className="flex justify-center">
          <Donut parts={parts} center={<><span className="text-[12px] text-ink2">{parts.length} {by === "position" ? "Aktien" : "Sektoren"}</span><span className="num text-[17px] font-semibold">{fmtMoney(total / 1000, 1, "Tsd. $")}</span></>} />
        </div>
        <ul className="mt-4 space-y-2">
          {parts.map((p) => (
            <li key={p.label} className="flex items-center gap-2 text-[14px]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
              <span className="flex-1 truncate">{p.label}</span>
              <span className="num text-ink2">{fmtPct(p.value / total, 0)}</span>
            </li>
          ))}
        </ul>
        {top && top.value / total > 0.35 && (
          <p className="mt-4 rounded-2xl bg-orange/10 px-3 py-2 text-[13px] text-ink">
            <b>{top.c.name}</b> macht {fmtPct(top.value / total, 0)} deines Depots aus. Eine einzelne Aktie trägt damit viel Risiko.
          </p>
        )}
      </Card>

      <Card className="lg:col-span-3">
        <SectionTitle title="Dein Depot in Kennzahlen" info="roic" />
        <p className="-mt-1 mb-4 text-[14px] text-ink2">Gewichtet nach Positionsgröße. So siehst du, welche Art von Unternehmen du insgesamt besitzt.</p>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-5">
          <Stat label="Umsatzwachstum" value={fmtPct(w((c) => c.m.revenueGrowth))} info="revenueGrowth" />
          <Stat label="EBIT-Marge" value={fmtPct(w((c) => c.m.ebitMargin))} info="ebitMargin" />
          <Stat label="ROIC" value={fmtPct(w((c) => c.m.roic), 0)} info="roic" />
          <Stat label="KGV" value={fmtMult(w((c) => c.m.pe))} info="kgv" />
          <Stat label="Beta" value={fmtNum(w((c) => c.beta), 2)} info="beta" />
        </div>
      </Card>

      <PositionSheet edit={edit} onClose={() => setEdit(null)} />
    </div>
  );
}

function PositionSheet({ edit, onClose }: { edit: Position | "new" | null; onClose: () => void }) {
  const setPosition = useStore((s) => s.setPosition);
  const positions = useStore((s) => s.positions);
  const toast = useUI((s) => s.showToast);
  const isNew = edit === "new";
  const initial = edit && edit !== "new" ? edit : null;
  const free = getCompanies().filter((c) => isNew ? !positions.some((p) => p.ticker === c.ticker) : true);
  const [ticker, setTicker] = useState<string>("");
  const [shares, setShares] = useState("");
  const [cost, setCost] = useState("");
  const [key, setKey] = useState<string | null>(null);

  // reset form whenever a different position is opened
  const k = edit === null ? null : isNew ? "new" : initial!.ticker;
  if (k !== key) {
    setKey(k);
    setTicker(initial?.ticker ?? free[0]?.ticker ?? "");
    setShares(initial ? String(initial.shares).replace(".", ",") : "10");
    setCost(initial ? String(initial.cost).replace(".", ",") : String(free[0]?.price ?? "").replace(".", ","));
  }

  const num = (s: string) => Number(s.replace(/\./g, "").replace(",", "."));
  const valid = ticker && num(shares) > 0 && num(cost) > 0;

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
            className="mt-1 w-full rounded-xl bg-card2 px-3 py-3 text-[16px] outline-none disabled:opacity-70"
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
            <input inputMode="decimal" value={shares} onChange={(e) => setShares(e.target.value)} className="num mt-1 w-full rounded-xl bg-card2 px-3 py-3 text-[16px] outline-none" />
          </label>
          <label className="block">
            <span className="text-[13px] font-medium text-ink2">Ø Kaufkurs in $</span>
            <input inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} className="num mt-1 w-full rounded-xl bg-card2 px-3 py-3 text-[16px] outline-none" />
          </label>
        </div>
        {valid && (
          <p className="text-[14px] text-ink2">
            Investiert: <span className="num font-medium text-ink">{fmtMoney(num(shares) * num(cost), 0)}</span>
          </p>
        )}
        <Button type="submit" disabled={!valid} className="w-full">
          Speichern
        </Button>
      </form>
    </Sheet>
  );
}

function Watchlist() {
  const watchlist = useStore((s) => s.watchlist);
  const plan = useStore((s) => s.plan);
  const toggle = useStore((s) => s.toggleWatch);
  const followed = useStore((s) => s.followedSectors);
  const toggleSector = useStore((s) => s.toggleSector);
  const toast = useUI((s) => s.showToast);
  const [q, setQ] = useState("");
  const atLimit = plan === "free" && watchlist.length >= FREE_LIMITS.watchlist;
  const watched = watchlist.map((t) => getCompany(t)).filter((c): c is Company => !!c);
  const candidates = getCompanies().filter(
    (c) => !watchlist.includes(c.ticker) && (!q || c.name.toLowerCase().includes(q.toLowerCase()) || c.ticker.toLowerCase().startsWith(q.toLowerCase())),
  );

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <SectionTitle title={`Watchlist · ${watched.length}${plan === "free" ? ` von ${FREE_LIMITS.watchlist}` : ""}`} />
        {watched.length === 0 ? (
          <EmptyState title="Deine Watchlist ist leer" text="Füge rechts Aktien hinzu, die du verfolgen möchtest." />
        ) : (
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[620px] text-[14px]">
              <thead>
                <tr className="text-left text-[12px] text-ink2">
                  <th className="px-2 pb-2 font-medium">Aktie</th>
                  <th className="px-2 pb-2 text-right font-medium">Kurs</th>
                  <th className="px-2 pb-2 text-right font-medium">KGV</th>
                  <th className="px-2 pb-2 text-right font-medium">Fairer Wert</th>
                  <th className="px-2 pb-2 text-right font-medium">Nächste Zahlen</th>
                  <th className="w-10 px-2 pb-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {watched.map((c) => {
                  const d = daysBetween(DEMO_TODAY, c.nextEarnings);
                  return (
                    <tr key={c.ticker}>
                      <td className="px-2 py-2.5">
                        <Link href={`/aktie/${c.ticker}`} className="flex items-center gap-2.5">
                          <TickerMark ticker={c.ticker} size={32} />
                          <span>
                            <span className="block font-semibold">{c.name}</span>
                            <span className="text-[12px] text-ink2">{c.sectorName}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-2 text-right">
                        <span className="num block font-medium">{fmtMoney(c.price)}</span>
                        <Delta value={c.change1d} className="text-[12px]" />
                      </td>
                      <td className="num px-2 text-right">{fmtMult(c.m.pe)}</td>
                      <td className="px-2 text-right">
                        <span className="num block">{fmtMoney(c.m.fairValue, 0)}</span>
                        <Delta value={c.m.fairUpside} d={0} className="text-[12px]" />
                      </td>
                      <td className="px-2 text-right">
                        <span className="block">{fmtDate(c.nextEarnings, false)}</span>
                        <span className={cx("text-[12px]", d <= 14 ? "font-semibold text-blue" : "text-ink2")}>{inDays(d)}</span>
                      </td>
                      <td className="px-2 text-right">
                        <button onClick={() => toggle(c.ticker)} aria-label={`${c.ticker} entfernen`} className="rounded-full p-1.5 text-ink3 hover:bg-card2 hover:text-red">
                          <X size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-[12px] text-ink3">Fairer Wert = erwarteter Gewinn je Aktie × eigenes 5-Jahres-Durchschnitts-KGV. Im Bewertungslabor passt du beides an.</p>
      </Card>

      <div className="space-y-5">
        <Card>
          <SectionTitle title="Hinzufügen" />
          {atLimit && <div className="mb-3"><UpgradeHint text={`Free: bis zu ${FREE_LIMITS.watchlist} Aktien. Mit Plus unbegrenzt.`} compact /></div>}
          <div className="flex items-center gap-2 rounded-xl bg-card2 px-3">
            <Search size={16} className="text-ink3" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name oder Ticker" aria-label="Aktie suchen" className="h-10 flex-1 bg-transparent text-[15px] outline-none" />
          </div>
          <div className="-mx-2 mt-2 max-h-[340px] overflow-y-auto">
            {candidates.map((c) => (
              <CompanyRow
                key={c.ticker}
                c={c}
                right={
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      const r = toggle(c.ticker);
                      toast(r.ok ? `${c.ticker} hinzugefügt` : `Free-Plan: maximal ${FREE_LIMITS.watchlist} Aktien`);
                    }}
                    aria-label={`${c.ticker} hinzufügen`}
                    className={cx("rounded-full p-1.5", atLimit ? "text-ink3" : "bg-blue/10 text-blue")}
                  >
                    <Plus size={17} />
                  </button>
                }
              />
            ))}
          </div>
        </Card>
        <Card>
          <SectionTitle title="Sektoren folgen" />
          <p className="-mt-1 mb-3 text-[14px] text-ink2">News aus diesen Sektoren erscheinen in deinem Feed.</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(SECTORS) as SectorId[]).map((s) => (
              <Chip key={s} active={followed.includes(s)} onClick={() => toggleSector(s)}>
                {SECTORS[s].name}
              </Chip>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

