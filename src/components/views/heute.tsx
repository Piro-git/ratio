"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Bell, CalendarDays, GraduationCap, Sparkles, Target, TrendingUp } from "lucide-react";
import { getCompanies, getCompany } from "@/lib/data/companies";
import { upcoming, KIND_LABEL } from "@/lib/data/events";
import { LESSONS } from "@/lib/data/lessons";
import { NEWS, IMPACT_LABEL } from "@/lib/data/news";
import { MARKET } from "@/lib/data/specs";
import { DEMO_TODAY, daysBetween, fmtAgo, fmtDate, fmtDateLong, fmtMoney, fmtNum, fmtPct, inDays } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { LineChart } from "../charts";
import { CompanyRow, portfolioSeries, thin } from "../stock";
import { Badge, Card, cx, Delta, PageHeader, SectionTitle, Segmented } from "../ui";

type PRange = "1M" | "6M" | "1J";
const PDAYS: Record<PRange, number> = { "1M": 21, "6M": 126, "1J": 252 };

export function HeuteView() {
  const watchlist = useStore((s) => s.watchlist);
  const positions = useStore((s) => s.positions);
  const lessons = useStore((s) => s.lessons);
  const theses = useStore((s) => s.theses);
  const openAsk = useUI((s) => s.openAsk);
  const [range, setRange] = useState<PRange>("1M");

  const all = getCompanies();
  const watched = watchlist.map((t) => getCompany(t)).filter((c): c is NonNullable<typeof c> => !!c);
  const mine = new Set([...watchlist, ...positions.map((p) => p.ticker)]);

  const pf = useMemo(() => {
    const value = positions.reduce((s, p) => s + (getCompany(p.ticker)?.price ?? 0) * p.shares, 0);
    const cost = positions.reduce((s, p) => s + p.cost * p.shares, 0);
    const prev = positions.reduce((s, p) => {
      const c = getCompany(p.ticker);
      return s + (c ? (c.price / (1 + c.change1d)) * p.shares : 0);
    }, 0);
    return { value, cost, dayAbs: value - prev, day: prev ? value / prev - 1 : 0, total: cost ? value / cost - 1 : 0 };
  }, [positions]);

  const series = useMemo(() => portfolioSeries(all, positions, PDAYS[range]), [all, positions, range]);

  const relevantNews = NEWS.filter((n) => n.tickers.some((t) => mine.has(t)) || n.sector === "makro").slice(0, 4);
  const events = upcoming((e) => !e.ticker || mine.has(e.ticker), 6);
  const nextLesson = LESSONS.find((l) => !lessons[l.slug]?.done);
  const doneCount = LESSONS.filter((l) => lessons[l.slug]?.done).length;

  const signals = useMemo(() => {
    const out: { ticker: string; text: string; tone: "green" | "red" | "orange" | "blue" }[] = [];
    for (const c of watched) {
      if (Math.abs(c.change1d) >= 0.015) out.push({ ticker: c.ticker, tone: c.change1d > 0 ? "green" : "red", text: `bewegt sich heute um ${fmtPct(c.change1d, 1, true)}` });
      const d = daysBetween(DEMO_TODAY, c.nextEarnings);
      if (d >= 0 && d <= 45) out.push({ ticker: c.ticker, tone: "blue", text: `legt ${inDays(d)} Zahlen vor (${fmtDate(c.nextEarnings, false)})` });
      if (c.m.fairUpside > 0.25) out.push({ ticker: c.ticker, tone: "orange", text: `: fairer Wert aus EPS × Ø-KGV liegt ${fmtPct(c.m.fairUpside, 0)} über dem Kurs` });
    }
    return out.slice(0, 5);
  }, [watched]);

  const best = [...watched].sort((a, b) => b.change1d - a.change1d)[0];
  const thesisNews = NEWS.find((n) => n.thesis && mine.has(n.tickers[0]));

  return (
    <>
      <PageHeader eyebrow={fmtDateLong(DEMO_TODAY)} title="Heute" sub="Was sich bei deinen Aktien getan hat und was als Nächstes ansteht." />

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Portfolio */}
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-ink2">Mein Portfolio</p>
              <p className="num mt-0.5 text-[34px] font-bold leading-tight">{fmtMoney(pf.value, 0)}</p>
              <p className="mt-0.5 text-[14px]">
                <Delta value={pf.day} /> <span className="num text-ink2">({pf.dayAbs >= 0 ? "+" : "−"}{fmtNum(Math.abs(pf.dayAbs), 0)} $) heute</span>
                <span className="mx-2 text-ink3">·</span>
                <Delta value={pf.total} /> <span className="text-ink2">gesamt</span>
              </p>
            </div>
            <Segmented size="sm" options={[{ value: "1M", label: "1M" }, { value: "6M", label: "6M" }, { value: "1J", label: "1J" }]} value={range} onChange={setRange} label="Zeitraum" />
          </div>
          <div className="mt-3">
            <LineChart
              labels={thin(series.labels)}
              series={[{ name: "Depotwert", color: series.values.at(-1)! >= series.values[0] ? "var(--green-fill)" : "var(--red-fill)", values: thin(series.values) }]}
              height={190}
              format={(v) => fmtMoney(v, 0)}
              labelFormat={(l) => fmtDate(l)}
              legend="hover"
            />
          </div>
          <Link href="/portfolio" className="mt-3 flex items-center gap-1 text-[15px] font-medium text-blue">
            {positions.length} Positionen ansehen <ArrowRight size={16} />
          </Link>
        </Card>

        {/* Briefing */}
        <Card className="flex flex-col bg-gradient-to-br from-[#0a84ff]/[0.07] to-[#5e5ce6]/[0.09]">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-[#5e5ce6]" />
            <h2 className="text-[17px] font-semibold">Tages-Briefing</h2>
            <span className="ml-auto text-[12px] text-ink2">60 Sek.</span>
          </div>
          <ol className="mt-4 space-y-3.5 text-[15px] leading-snug">
            {best && (
              <li className="flex gap-3">
                <span className="num mt-px text-[13px] font-bold text-[#5e5ce6]">1</span>
                <span>
                  Stärkste Aktie deiner Watchlist ist <b>{best.name}</b> mit <Delta value={best.change1d} />.
                </span>
              </li>
            )}
            {thesisNews && (
              <li className="flex gap-3">
                <span className="num mt-px text-[13px] font-bold text-[#5e5ce6]">2</span>
                <span>
                  {thesisNews.title}. Das <b>{thesisNews.thesis!.relation}</b> deine These zu {thesisNews.tickers[0]}.
                </span>
              </li>
            )}
            {events[0] && (
              <li className="flex gap-3">
                <span className="num mt-px text-[13px] font-bold text-[#5e5ce6]">3</span>
                <span>
                  Nächster Termin: <b>{events[0].title}</b> {inDays(daysBetween(DEMO_TODAY, events[0].date))}.
                </span>
              </li>
            )}
          </ol>
          <button onClick={() => openAsk("Was gibt es Neues bei Alphabet?")} className="mt-auto flex items-center gap-1.5 pt-5 text-left text-[15px] font-medium text-blue">
            Nachfragen bei Frag Ratio <ArrowRight size={16} />
          </button>
        </Card>

        {/* Watchlist */}
        <Card className="lg:col-span-2">
          <SectionTitle title="Watchlist" href="/portfolio" linkLabel="Bearbeiten" />
          {watched.length === 0 ? (
            <p className="py-6 text-center text-[15px] text-ink2">Noch keine Aktien beobachtet. Tippe auf einer Aktie auf den Stern.</p>
          ) : (
            <div className="-mx-2">
              {watched.map((c) => (
                <CompanyRow key={c.ticker} c={c} sub={`${c.ticker} · ${c.sectorName}`} />
              ))}
            </div>
          )}
        </Card>

        {/* Signals */}
        <Card>
          <SectionTitle title="Signale" action={<Bell size={18} className="text-ink3" />} />
          <ul className="space-y-3">
            {signals.map((s, i) => (
              <li key={i}>
                <Link href={`/aktie/${s.ticker}`} className="flex gap-3 text-[14px] leading-snug hover:opacity-80">
                  <span
                    className={cx(
                      "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                      s.tone === "green" && "bg-green-fill",
                      s.tone === "red" && "bg-red-fill",
                      s.tone === "orange" && "bg-orange-fill",
                      s.tone === "blue" && "bg-blue",
                    )}
                  />
                  <span>
                    <b>{s.ticker}</b>{s.text.startsWith(":") ? "" : " "}{s.text}
                  </span>
                </Link>
              </li>
            ))}
            {signals.length === 0 && <li className="text-[14px] text-ink2">Heute keine besonderen Signale.</li>}
          </ul>
          {Object.keys(theses).length === 0 && (
            <Link href="/aktie/GOOGL/these" className="mt-4 flex items-center gap-2 rounded-2xl bg-card2 px-3 py-2.5 text-[14px] hover:bg-card3">
              <Target size={16} className="text-blue" />
              <span className="flex-1">Prüf deine Alphabet-These vor den Q4-Zahlen</span>
              <ArrowRight size={15} className="text-ink3" />
            </Link>
          )}
        </Card>

        {/* News */}
        <Card className="lg:col-span-2">
          <SectionTitle title="Für dich relevant" href="/news" />
          <ul className="divide-y divide-line">
            {relevantNews.map((n) => (
              <li key={n.id} className="py-3 first:pt-0 last:pb-0">
                <Link href={n.tickers[0] ? `/aktie/${n.tickers[0]}/news` : "/news"} className="group block">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink2">
                    {n.tickers.slice(0, 3).map((t) => (
                      <span key={t} className="font-semibold text-ink">{t}</span>
                    ))}
                    {n.sector === "makro" && <span className="font-semibold text-ink">Makro</span>}
                    <Badge tone={n.impact === "pos" ? "green" : n.impact === "neg" ? "red" : "orange"}>{IMPACT_LABEL[n.impact]}</Badge>
                    <span>{fmtAgo(n.hoursAgo)}</span>
                  </div>
                  <p className="mt-1 text-[16px] font-semibold leading-snug group-hover:text-blue">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[14px] text-ink2">{n.why}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        {/* Calendar */}
        <Card>
          <SectionTitle title="Termine" href="/news#kalender" action={<CalendarDays size={18} />} />
          <ul className="space-y-3">
            {events.map((e) => (
              <li key={e.id} className="flex items-center gap-3">
                <span className="flex w-11 shrink-0 flex-col items-center rounded-xl bg-card2 py-1">
                  <span className="text-[10px] font-semibold uppercase text-red">{fmtDate(e.date, false).split(" ")[1]}</span>
                  <span className="num text-[17px] font-bold leading-none">{fmtDate(e.date, false).split(".")[0]}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{e.title}</span>
                  <span className="text-[12px] text-ink2">
                    {KIND_LABEL[e.kind]} · {e.dateLabel ?? inDays(daysBetween(DEMO_TODAY, e.date))}
                    {e.tentative && " · voraussichtlich"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Learn */}
        {nextLesson && (
          <Card className="lg:col-span-1">
            <div className="flex items-center gap-2 text-[13px] font-medium text-ink2">
              <GraduationCap size={17} /> Weiterlernen · {doneCount} von {LESSONS.length}
            </div>
            <p className="mt-2 text-[20px] font-semibold leading-snug">{nextLesson.title}</p>
            <p className="mt-1 text-[14px] text-ink2">{nextLesson.summary}</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-card2">
              <div className="h-full rounded-full bg-blue" style={{ width: `${(doneCount / LESSONS.length) * 100}%` }} />
            </div>
            <Link href={`/lernen/${nextLesson.slug}`} className="mt-4 inline-flex items-center gap-1 text-[15px] font-medium text-blue">
              Lektion starten · {nextLesson.minutes} Min. <ArrowRight size={16} />
            </Link>
          </Card>
        )}

        {/* Market */}
        <Card className="lg:col-span-2">
          <SectionTitle title="Markt" action={<TrendingUp size={18} className="text-ink3" />} />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {MARKET.map((m) => (
              <div key={m.name} className="rounded-2xl bg-card2 px-4 py-3">
                <p className="text-[13px] text-ink2">{m.name}</p>
                <p className="num mt-0.5 text-[19px] font-semibold">{m.unit ? `${fmtNum(m.value, 2)} %` : fmtNum(m.value, 0)}</p>
                {m.unit ? (
                  <p className="num text-[13px] text-ink2">{m.change > 0 ? "+" : "−"}{fmtNum(Math.abs(m.change) * 10000, 0)} Bp.</p>
                ) : (
                  <Delta value={m.change} className="text-[13px]" />
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
