"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { getCompany, getPeers } from "@/lib/data/companies";
import { newsFor, IMPACT_LABEL } from "@/lib/data/news";
import { CLOUD_SHARE } from "@/lib/data/specs";
import { DEMO_TODAY, daysBetween, fmtAgo, fmtBig, fmtDate, fmtMoney, fmtMult, fmtPct, inDays, fmtNum } from "@/lib/format";
import { weightedTarget } from "@/lib/engine/metrics";
import { fiveAnswers, ratingScore, STATUS_LABEL, suggestedRatings } from "@/lib/insights";
import { useStore } from "@/lib/store";
import { FairRange, LineChart, ShareBar } from "../../charts";
import { CompanyRow, RANGES, sliceRange, thin, useValuation, type Range } from "../../stock";
import { Card, cx, Delta, InfoButton, Segmented, Signal, Stat, StatusDot, TextLink } from "../../ui";

const RANGE_PHRASE: Record<Range, string> = { "1M": "in einem Monat", "6M": "in sechs Monaten", "1J": "in einem Jahr", "5J": "in fünf Jahren" };

export function OverviewView({ ticker }: { ticker: string }) {
  const c = getCompany(ticker)!;
  const mode = useStore((s) => s.mode);
  const valuation = useStore((s) => s.valuations[c.ticker]);
  const savedRatings = useStore((s) => s.ratings[c.ticker]);
  const { fair, scenarios } = useValuation(c);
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
  const target = weightedTarget(scenarios);
  const score = ratingScore(savedRatings ?? suggestedRatings(c));
  const fairUp = fair / c.price - 1;
  const d = daysBetween(DEMO_TODAY, c.nextEarnings);
  const cloudRow = CLOUD_SHARE.rows.find((r) => r.ticker === c.ticker);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <div className="mb-1 flex items-center justify-between gap-3">
          <p className="text-[13.5px] text-ink2">
            <Delta value={change} d={1} /> {RANGE_PHRASE[range]}
          </p>
          <Segmented size="sm" options={RANGES} value={range} onChange={setRange} label="Zeitraum" />
        </div>
        <LineChart
          labels={pts.map((p) => p.d)}
          series={[{ name: "Kurs", color: change >= 0 ? "var(--green-fill)" : "var(--red-fill)", values: pts.map((p) => p.p) }]}
          height={250}
          format={(v) => fmtMoney(v)}
          labelFormat={(l) => fmtDate(l)}
        />
        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-5 sm:grid-cols-4">
          <Stat label="Börsenwert" value={fmtBig(c.m.marketCap)} info="marketCap" />
          <Stat label="KGV" value={fmtMult(c.m.pe)} sub={`Ø 5 Jahre ${fmtMult(c.peMedian5y, 0)}`} info="kgv" />
          <Stat label="Forward-KGV" value={fmtMult(c.m.fwdPe)} info="fwdKgv" />
          <Stat label="Dividende" value={fmtPct(c.dividendYield, 2)} info="dividendYield" />
          {mode === "profi" && (
            <>
              <Stat label="EV/EBITDA" value={fmtMult(c.m.evEbitda)} info="evEbitda" />
              <Stat label="FCF-Rendite" value={fmtPct(c.m.fcfYield)} info="fcfYield" />
              <Stat label="Beta" value={fmtNum(c.beta, 2)} info="beta" />
              <Stat label="52 Wochen" value={`${fmtNum(lo, 0)}–${fmtNum(hi, 0)} $`} />
            </>
          )}
        </div>
      </Card>

      <Card title="Fairer Wert" info="fairValue" bodyClassName="flex flex-col">
        <div className="flex items-baseline gap-2.5">
          <p className="num text-[32px] font-semibold leading-none tracking-[-0.03em]">{fmtMoney(fair)}</p>
          <span className={cx("num text-[14px] font-medium", fairUp > 0.05 ? "text-green" : fairUp < -0.05 ? "text-red" : "text-ink2")}>{fmtPct(fairUp, 1, true)}</span>
        </div>
        <p className="mt-1.5 text-[12.5px] text-ink2">
          {valuation ? "Deine Annahmen" : "Standard"}: EPS {fmtMoney(valuation?.eps ?? c.fwdEps)} × KGV {fmtMult(valuation?.pe ?? c.peMedian5y, 0)}
        </p>
        <FairRange price={c.price} fair={fair} scenarios={scenarios} className="mt-5" />
        <dl className="mt-3 space-y-2.5 border-t border-line pt-4 text-[13.5px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1 text-ink2">Szenario-Kursziel <InfoButton k="weightedTarget" /></dt>
            <dd className="num font-medium">{fmtMoney(target, 0)} <span className={target >= c.price ? "text-green" : "text-red"}>({fmtPct(target / c.price - 1, 0, true)})</span></dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink2">Dein Rating</dt>
            <dd className="num font-medium">{fmtNum(Math.round(score * 2) / 2, score % 1 ? 1 : 0)} / 10</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-1 text-ink2">PEG <InfoButton k="peg" /></dt>
            <dd className="num font-medium">{fmtMult(c.m.peg, 2)}</dd>
          </div>
        </dl>
        <div className="mt-auto pt-5">
          <Link href={`/aktie/${c.ticker}/bewertung`} className="flex items-center justify-between rounded-[12px] bg-card2 px-3.5 py-2.5 text-[13.5px] font-medium transition-colors hover:bg-card3">
            Im Bewertungslabor anpassen
            <ChevronRight size={16} className="text-ink2" />
          </Link>
        </div>
      </Card>

      <Card className="lg:col-span-2" title="Die fünf Fragen" sub="Automatische Einordnung nach festen Regeln aus den Kennzahlen der letzten 12 Monate. Keine Empfehlung." action={<span className="num text-[13px] font-medium text-ink2">{strong} von 5 stark</span>}>
        <ul className="divide-y divide-line">
          {answers.map((a) => (
            <li key={a.id} className="flex gap-3 py-3.5 first:pt-2 last:pb-0">
              <span className="pt-[7px]"><StatusDot status={a.status} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-[14.5px] font-semibold">{a.question}</p>
                  <p className="flex items-center gap-1.5 text-[12.5px] text-ink2">
                    {a.metric} <span className="num font-semibold text-ink">{a.value}</span>
                    <InfoButton k={a.glossary} />
                  </p>
                </div>
                <p className="mt-0.5 text-[14px] leading-relaxed text-ink2">
                  <span className="font-medium text-ink">{STATUS_LABEL[a.status]}.</span> {a.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <div className="space-y-4">
        <Card title="Über das Unternehmen">
          <p className="text-[14px] leading-relaxed">{c.description}</p>
          <dl className="mt-4 divide-y divide-line border-t border-line text-[13.5px]">
            <div className="flex justify-between gap-3 py-2"><dt className="shrink-0 text-ink2">Nächste Zahlen</dt><dd className="text-right font-medium">{fmtDate(c.nextEarnings)} · {inDays(d)}</dd></div>
            <div className="flex justify-between gap-3 py-2"><dt className="text-ink2">Geschäftsjahr endet</dt><dd className="font-medium">{c.fiscalYearEnd}</dd></div>
            <div className="flex justify-between gap-3 py-2"><dt className="text-ink2">Umsatz (12 M.)</dt><dd className="num font-medium">{fmtBig(c.ttm.revenue)}</dd></div>
            <div className="flex justify-between gap-3 pt-2"><dt className="text-ink2">Nettogewinn (12 M.)</dt><dd className="num font-medium">{fmtBig(c.ttm.netIncome)}</dd></div>
          </dl>
        </Card>
        {cloudRow && (
          <Card title="Cloud-Marktanteil" action={<TextLink href="/maerkte">Sektor-Radar</TextLink>}>
            <div className="flex items-baseline gap-2">
              <p className="num text-[26px] font-semibold tracking-[-0.02em]">{fmtPct(cloudRow.share, 0)}</p>
              {cloudRow.prev != null && <span className={cx("num text-[13px] font-medium", cloudRow.share > cloudRow.prev ? "text-green" : "text-red")}>Vorjahr {fmtPct(cloudRow.prev, 0)}</span>}
            </div>
            <p className="text-[12.5px] text-ink2">{CLOUD_SHARE.period}, weltweite Cloud-Infrastruktur</p>
            <ShareBar value={cloudRow.share / 0.4} className="mt-3" />
          </Card>
        )}
      </div>

      <Card className="lg:col-span-2" title="Aktuelle News" action={<TextLink href={`/aktie/${c.ticker}/news`}>Alle</TextLink>}>
        {news.length === 0 ? (
          <p className="text-[14px] text-ink2">Keine aktuellen Meldungen im Demo-Feed.</p>
        ) : (
          <ul className="divide-y divide-line">
            {news.map((n) => (
              <li key={n.id} className="py-3 first:pt-1 last:pb-0">
                <div className="flex items-center gap-2.5 text-[12px] text-ink2">
                  <Signal tone={n.impact === "pos" ? "green" : n.impact === "neg" ? "red" : "orange"}>{IMPACT_LABEL[n.impact]}</Signal>
                  {fmtAgo(n.hoursAgo)}
                </div>
                <p className="mt-1 text-[14.5px] font-semibold leading-snug">{n.title}</p>
                <p className="mt-0.5 text-[13.5px] text-ink2">{n.why}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Vergleichbare Aktien" action={<TextLink href={`/maerkte/vergleich?t=${[c.ticker, ...peers.slice(0, 1).map((p) => p.ticker)].join(",")}`}>Vergleichen</TextLink>}>
        <div className="-mx-3">
          {peers.map((p) => (
            <CompanyRow key={p.ticker} c={p} spark={false} sub={`${p.name} · KGV ${fmtMult(p.m.pe)}`} />
          ))}
        </div>
      </Card>
    </div>
  );
}
