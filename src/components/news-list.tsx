"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Lightbulb, Target } from "lucide-react";
import { IMPACT_LABEL, type NewsItem } from "@/lib/data/news";
import { DEMO_TODAY, daysBetween, fmtAgo, fmtDate, inDays, monthShort } from "@/lib/format";
import { KIND_LABEL, type CalendarEvent } from "@/lib/data/events";
import { useStore } from "@/lib/store";
import { Badge, cx } from "./ui";

export function NewsCard({ n, compact }: { n: NewsItem; compact?: boolean }) {
  const [open, setOpen] = useState(!compact);
  const read = useStore((s) => s.readNews.includes(n.id));
  const markRead = useStore((s) => s.markRead);
  return (
    <article className={cx("card p-5", read && "opacity-80")}>
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink2">
        {n.tickers.map((t) => (
          <Link key={t} href={`/aktie/${t}`} className="rounded-md bg-card2 px-1.5 py-0.5 font-semibold text-ink hover:bg-card3">
            {t}
          </Link>
        ))}
        {n.sector === "makro" && <span className="rounded-md bg-card2 px-1.5 py-0.5 font-semibold text-ink">Makro</span>}
        <Badge tone={n.impact === "pos" ? "green" : n.impact === "neg" ? "red" : "orange"}>{IMPACT_LABEL[n.impact]}</Badge>
        <span>{n.tag}</span>
        <span>·</span>
        <span>{fmtAgo(n.hoursAgo)}</span>
      </div>
      <h3 className="mt-2 text-[18px] font-semibold leading-snug">{n.title}</h3>
      <p className="mt-1 text-[15px] leading-relaxed text-ink2">{n.summary}</p>
      {n.thesis && (
        <p className={cx("mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-[14px]", n.thesis.relation === "stützt" ? "bg-green/10" : "bg-red/10")}>
          <Target size={16} className={cx("mt-0.5 shrink-0", n.thesis.relation === "stützt" ? "text-green" : "text-red")} />
          <span>
            <b>{n.thesis.relation === "stützt" ? "Stützt" : "Belastet"} deine These</b> · {n.thesis.kpi}
          </span>
        </p>
      )}
      <button
        onClick={() => {
          setOpen((v) => !v);
          markRead(n.id);
        }}
        aria-expanded={open}
        className="mt-3 flex items-center gap-1.5 text-[14px] font-medium text-blue"
      >
        <Lightbulb size={15} /> Einordnung
        <ChevronDown size={15} className={cx("transition-transform", open && "rotate-180")} />
      </button>
      {open && <p className="mt-2 border-l-2 border-blue/40 pl-3 text-[15px] leading-relaxed">{n.why}</p>}
      <p className="mt-3 text-[11px] text-ink3">{n.source} · erfundenes Beispiel für den Prototyp</p>
    </article>
  );
}

export function EventList({ events }: { events: CalendarEvent[] }) {
  const month = (iso: string) => `${monthShort(iso)} ${iso.slice(0, 4)}`;
  return (
    <ul>
      {events.map((e, i) => {
        const m = month(e.date);
        const header = i === 0 || month(events[i - 1].date) !== m ? m : null;
        const d = daysBetween(DEMO_TODAY, e.date);
        return (
          <li key={e.id}>
            {header && <p className="pb-1 pt-4 text-[12px] font-semibold uppercase tracking-wide text-ink2 first:pt-0">{header}</p>}
            <div className="flex items-center gap-3 py-2">
              <span className="num w-8 shrink-0 text-center text-[17px] font-bold">{fmtDate(e.date, false).split(".")[0]}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium leading-snug">
                  {e.ticker && (
                    <Link href={`/aktie/${e.ticker}`} className="mr-1 font-semibold text-blue">
                      {e.ticker}
                    </Link>
                  )}
                  {e.title.replace(/^[^:]+: /, e.ticker ? "" : "$&")}
                </span>
                <span className="text-[12px] text-ink2">
                  {KIND_LABEL[e.kind]} · {e.dateLabel ?? inDays(d)}
                  {e.tentative && " · voraussichtlich"}
                </span>
              </span>
              <span
                className={cx(
                  "h-2 w-2 shrink-0 rounded-full",
                  e.kind === "earnings" && "bg-blue",
                  e.kind === "katalysator" && "bg-[#5e5ce6]",
                  e.kind === "makro" && "bg-ink3",
                  e.kind === "dividende" && "bg-green-fill",
                )}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
