"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { getCompany, getPeers } from "@/lib/data/companies";
import { newsFor, IMPACT_LABEL } from "@/lib/data/news";
import { CLOUD_SHARE } from "@/lib/data/specs";
import { DEMO_TODAY, daysBetween, fmtAgo, fmtBig, fmtDate, fmtMoney, fmtMult, fmtPct, inDays, fmtNum } from "@/lib/format";
import { weightedTarget } from "@/lib/engine/metrics";
import { fiveAnswers, ratingScore, STATUS_LABEL, suggestedRatings, suggestedScenarios } from "@/lib/insights";
import { useStore } from "@/lib/store";
import { LineChart, ShareBar } from "../../charts";
import { CompanyRow, RANGES, sliceRange, thin, type Range } from "../../stock";
import { Badge, Card, cx, InfoButton, SectionTitle, Segmented, Stat, StatusDot } from "../../ui";

export function OverviewView({ ticker }: { ticker: string }) {
  const c = getCompany(ticker)!;
  const mode = useStore((s) => s.mode);
  const valuation = useStore((s) => s.valuations[c.ticker]);
  const [range, setRange] = useState<Range>("1J");
  const pts = useMemo(() => thin(sliceRange(c.prices, range)), [c, range]);
  const change = pts.at(-1)!.p / pts[0].p - 1;
  const answers = fiveAnswers(c);
  const strong = answers.filter((a) => a.status === "good").length;
  const news = newsFor(c.ticker).slice(0, 3);
  const peers = getPeers(c.ticker, 4);
  const year = c.prices.slice(-253).map((p) => p.p);
  const lo = Math.min(...year);
  const hi = Math.max(...year);
  const fair = valuation ? valuation.eps * valuation.pe : c.m.fairValue;
  const savedScenarios = useStore((s) => s.scenarios[c.ticker]);
  const savedRatings = useStore((s) => s.ratings[c.ticker]);
  const target = weightedTarget(savedScenarios ?? suggestedScenarios(c));
  const score = ratingScore(savedRatings ?? suggestedRatings(c));
  const fairUp = fair / c.price - 1;
  const d = daysBetween(DEMO_TODAY, c.nextEarnings);
  const cloudRow = CLOUD_SHARE.rows.find((r) => r.ticker === c.ticker);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <div className="mb-1 flex items-center justify-between gap-3">
          <p className="text-[14px] text-ink2">
            {RANGES.find((r) => r.value === range)?.label}: <Delta2 v={change} />
          </p>
          <Segmented size="sm" options={RANGES} value={range} onChange={setRange} label="Zeitraum" />
        </div>
        <LineChart
          labels={pts.map((p) => p.d)}
          series={[{ name: "Kurs", color: change >= 0 ? "var(--green-fill)" : "var(--red-fill)", values: pts.map((p) => p.p) }]}
          height={260}
          format={(v) => fmtMoney(v)}
          labelFormat={(l) => fmtDate(l)}
        />
        <div className="mt-5 grid grid-cols-2 gap-5 border-t border-line pt-5 sm:grid-cols-4">
          <Stat label="Börsenwert" value={fmtBig(c.m.marketCap)} info="marketCap" />
          <Stat label="KGV" value={fmtMult(c.m.pe)} sub={`Ø 5 J. ${fmtMult(c.peMedian5y, 0)}`} info="kgv" />
          <Stat label="Forward-KGV" value={fmtMult(c.m.fwdPe)} info="fwdKgv" />
          <Stat label="Dividende" value={fmtPct(c.dividendYield, 2)} info="dividendYield" />
          {mode === "profi" && (
            <>
              <Stat label="EV/EBITDA" value={fmtMult(c.m.evEbitda)} info="evEbitda" />
              <Stat label="FCF-Rendite" value={fmtPct(c.m.fcfYield)} info="fcfYield" />
              <Stat label="Beta" value={fmtNum(c.beta, 2)} info="beta" />
              <Stat label="52 Wochen" value={<span className="text-[17px]">{fmtNum(lo, 0)}–{fmtNum(hi, 0)} $</span>} />
            </>
          )}
        </div>
      </Card>

      <Card className="flex flex-col">
        <SectionTitle title="Fairer Wert" info="fairValue" />
        <p className="num text-[34px] font-bold leading-tight">{fmtMoney(fair)}</p>
        <p className="text-[15px]">
          <span className={cx("num font-semibold", fairUp > 0.05 ? "text-green" : fairUp < -0.05 ? "text-red" : "text-ink2")}>{fmtPct(fairUp, 1, true)}</span>
          <span className="text-ink2"> zum aktuellen Kurs</span>
        </p>
        <FairBar price={c.price} fair={fair} />
        <p className="mt-3 text-[14px] text-ink2">
          {valuation ? "Deine Annahmen" : "Standard"}: EPS {fmtMoney(valuation?.eps ?? c.fwdEps)} × KGV {fmtMult(valuation?.pe ?? c.peMedian5y, 0)}
        </p>
        <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-[14px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1 text-ink2">Szenario-Kursziel <InfoButton k="weightedTarget" /></dt>
            <dd className="num font-semibold">{fmtMoney(target, 0)} <span className={target >= c.price ? "text-green" : "text-red"}>({fmtPct(target / c.price - 1, 0, true)})</span></dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink2">Dein Rating</dt>
            <dd className="num font-semibold">{fmtNum(Math.round(score * 2) / 2, score % 1 ? 1 : 0)}/10</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1 text-ink2">PEG <InfoButton k="peg" /></dt>
            <dd className="num font-semibold">{fmtMult(c.m.peg, 2)}</dd>
          </div>
        </dl>
        <Link href={`/aktie/${c.ticker}/bewertung`} className="mt-auto flex items-center gap-1 pt-4 text-[15px] font-medium text-blue">
          Im Bewertungslabor anpassen <ArrowRight size={16} />
        </Link>
      </Card>

      <Card className="lg:col-span-2">
        <SectionTitle title="Die fünf Fragen" action={<Badge tone={strong >= 4 ? "green" : strong >= 2 ? "blue" : "orange"}>{strong} von 5 stark</Badge>} />
        <ul className="divide-y divide-line">
          {answers.map((a) => (
            <li key={a.id} className="flex gap-3 py-3.5 first:pt-1 last:pb-0">
              <span className="pt-1.5"><StatusDot status={a.status} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-[16px] font-semibold">{a.question}</p>
                  <p className="flex items-center gap-1.5 text-[13px] text-ink2">
                    {a.metric} <span className="num font-semibold text-ink">{a.value}</span>
                    <InfoButton k={a.glossary} />
                  </p>
                </div>
                <p className="mt-0.5 text-[15px] leading-relaxed text-ink2">
                  <span className="font-medium text-ink">{STATUS_LABEL[a.status]}.</span> {a.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[12px] text-ink3">Automatische Einordnung nach festen Regeln aus den Kennzahlen der letzten 12 Monate. Keine Empfehlung.</p>
      </Card>

      <div className="space-y-5">
        <Card>
          <SectionTitle title="Über das Unternehmen" />
          <p className="text-[15px] leading-relaxed">{c.description}</p>
          <dl className="mt-4 space-y-2 text-[14px]">
            <div className="flex justify-between gap-3"><dt className="shrink-0 text-ink2">Nächste Zahlen</dt><dd className="text-right font-medium">{fmtDate(c.nextEarnings)} · {inDays(d)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink2">Geschäftsjahr endet</dt><dd className="font-medium">{c.fiscalYearEnd}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink2">Umsatz (12 M.)</dt><dd className="num font-medium">{fmtBig(c.ttm.revenue)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-ink2">Nettogewinn (12 M.)</dt><dd className="num font-medium">{fmtBig(c.ttm.netIncome)}</dd></div>
          </dl>
        </Card>
        {cloudRow && (
          <Card>
            <SectionTitle title="Cloud-Marktanteil" />
            <p className="num text-[28px] font-bold">{fmtPct(cloudRow.share, 0)}</p>
            <p className="text-[13px] text-ink2">
              {CLOUD_SHARE.period}
              {cloudRow.prev != null && <> · Vorjahr {fmtPct(cloudRow.prev, 0)}</>}
            </p>
            <ShareBar value={cloudRow.share / 0.4} className="mt-3" />
            <Link href="/entdecken" className="mt-3 block text-[14px] font-medium text-blue">Zum Sektor-Radar →</Link>
          </Card>
        )}
      </div>

      <Card className="lg:col-span-2">
        <SectionTitle title="Aktuelle News" href={`/aktie/${c.ticker}/news`} />
        {news.length === 0 ? (
          <p className="text-[15px] text-ink2">Keine aktuellen Meldungen im Demo-Feed.</p>
        ) : (
          <ul className="divide-y divide-line">
            {news.map((n) => (
              <li key={n.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-2 text-[12px] text-ink2">
                  <Badge tone={n.impact === "pos" ? "green" : n.impact === "neg" ? "red" : "orange"}>{IMPACT_LABEL[n.impact]}</Badge>
                  {fmtAgo(n.hoursAgo)}
                </div>
                <p className="mt-1 text-[16px] font-semibold leading-snug">{n.title}</p>
                <p className="mt-0.5 text-[14px] text-ink2">{n.why}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <SectionTitle title="Vergleichbare Aktien" />
        <div className="-mx-2">
          {peers.map((p) => (
            <CompanyRow key={p.ticker} c={p} spark={false} sub={`KGV ${fmtMult(p.m.pe)} · Wachstum ${fmtPct(p.m.revenueGrowth, 0)}`} />
          ))}
        </div>
      </Card>
    </div>
  );
}

function Delta2({ v }: { v: number }) {
  return <span className={cx("num font-semibold", v >= 0 ? "text-green" : "text-red")}>{fmtPct(v, 1, true)}</span>;
}

/** Price vs. fair value on one scale. */
export function FairBar({ price, fair }: { price: number; fair: number }) {
  const lo = Math.min(price, fair) * 0.85;
  const hi = Math.max(price, fair) * 1.1;
  const pos = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  const up = fair >= price;
  return (
    <div className="relative mt-6 h-10">
      <div className="absolute inset-x-0 top-4 h-2 rounded-full bg-card2" />
      <div
        className="absolute top-4 h-2 rounded-full"
        style={{ left: pos(Math.min(price, fair)), width: `calc(${pos(Math.max(price, fair))} - ${pos(Math.min(price, fair))})`, background: up ? "var(--green-fill)" : "var(--red-fill)", opacity: 0.5 }}
      />
      <div className="absolute top-2.5 h-5 w-[3px] -translate-x-1/2 rounded-full bg-ink" style={{ left: pos(price) }} />
      <span className="absolute -top-3 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium text-ink2" style={{ left: pos(price) }}>Kurs</span>
      <div className="absolute top-2.5 h-5 w-[3px] -translate-x-1/2 rounded-full" style={{ left: pos(fair), background: up ? "var(--green)" : "var(--red)" }} />
      <span className="absolute top-8 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium" style={{ left: pos(fair), color: up ? "var(--green)" : "var(--red)" }}>Fair</span>
    </div>
  );
}
