"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Target } from "lucide-react";
import { IMPACT_LABEL, type NewsItem } from "@/lib/data/news";
import { DEMO_TODAY, daysBetween, fmtAgo, fmtDate, inDays, monthShort } from "@/lib/format";
import { KIND_LABEL, type CalendarEvent } from "@/lib/data/events";
import { useStore } from "@/lib/store";
import { cx, Signal } from "./ui";

export function NewsCard({ n, compact }: { n: NewsItem; compact?: boolean }) {
  const [open, setOpen] = useState(!compact);
  const read = useStore((s) => s.readNews.includes(n.id));
  const markRead = useStore((s) => s.markRead);
  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12px] text-ink2">
        {n.tickers.map((t) => (
          <Link key={t} href={`/aktie/${t}`} className="ticker rounded-[6px] bg-card2 px-1.5 py-0.5 text-[11.5px] text-ink transition-colors hover:bg-card3">
            {t}
          </Link>
        ))}
        {n.sector === "makro" && <span className="rounded-[6px] bg-card2 px-1.5 py-0.5 font-medium text-ink">Makro</span>}
        <Signal tone={n.impact === "pos" ? "green" : n.impact === "neg" ? "red" : "orange"}>{IMPACT_LABEL[n.impact]}</Signal>
        <span>{n.tag}</span>
        <span aria-hidden>·</span>
        <span>{fmtAgo(n.hoursAgo)}</span>
        {!read && compact && <span className="ml-auto h-2 w-2 rounded-full bg-blue" aria-label="Ungelesen" />}
      </div>
      <h3 className="mt-2.5 text-[16.5px] font-semibold leading-snug tracking-[-0.012em]">{n.title}</h3>
      <p className="mt-1 text-[14.5px] leading-relaxed text-ink2">{n.summary}</p>
      {n.thesis && (
        <p className="mt-3 flex items-start gap-2 text-[13.5px]">
          <Target size={15} className={cx("mt-0.5 shrink-0", n.thesis.relation === "stützt" ? "text-green" : "text-red")} />
          <span>
            <span className={cx("font-semibold", n.thesis.relation === "stützt" ? "text-green" : "text-red")}>{n.thesis.relation === "stützt" ? "Stützt" : "Belastet"} deine These</span>
            <span className="text-ink2"> · {n.thesis.kpi}</span>
          </span>
        </p>
      )}
      <div className="mt-3 border-t border-line pt-3">
        <button
          onClick={() => {
            setOpen((v) => !v);
            markRead(n.id);
          }}
          aria-expanded={open}
          className="flex items-center gap-1 text-[13.5px] font-medium text-blue"
        >
          Was bedeutet das?
          <ChevronDown size={15} className={cx("transition-transform duration-200", open && "rotate-180")} />
        </button>
        {open && <p className="fade-in mt-2 text-[14.5px] leading-relaxed">{n.why}</p>}
        <p className="mt-3 text-[11.5px] text-ink2">{n.source} · erfundenes Beispiel für den Prototyp</p>
      </div>
    </article>
  );
}

const KIND_DOT: Record<CalendarEvent["kind"], string> = {
  earnings: "bg-blue",
  katalysator: "bg-ink",
  makro: "bg-ink3",
  dividende: "bg-green-fill",
};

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
            {header && <p className="pb-1 pt-4 text-[12px] font-medium text-ink2 first:pt-0">{header}</p>}
            <div className="flex items-start gap-3 border-b border-line py-2.5 last:border-0">
              <span className="num w-7 shrink-0 pt-px text-right text-[15px] font-semibold">{fmtDate(e.date, false).split(".")[0]}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-medium leading-snug">
                  {e.ticker && (
                    <Link href={`/aktie/${e.ticker}`} className="ticker mr-1.5 text-[12px] text-blue hover:underline">
                      {e.ticker}
                    </Link>
                  )}
                  {e.title.replace(/^[^:]+: /, e.ticker ? "" : "$&")}
                </span>
                <span className="mt-0.5 flex items-start gap-1.5 text-[12px] text-ink2">
                  <span className={cx("mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full", KIND_DOT[e.kind])} />
                  <span>
                    {KIND_LABEL[e.kind]} · {e.dateLabel ?? inDays(d)}
                    {e.tentative && " · voraussichtlich"}
                  </span>
                </span>
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
