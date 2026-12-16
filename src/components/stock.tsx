"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import type { Company, PricePoint } from "@/lib/data/companies";
import { fmtMoney } from "@/lib/format";
import { FREE_LIMITS, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Sparkline } from "./charts";
import { cx, Delta, TickerMark } from "./ui";

export type Range = "1M" | "6M" | "1J" | "5J";
export const RANGES: { value: Range; label: string }[] = [
  { value: "1M", label: "1M" },
  { value: "6M", label: "6M" },
  { value: "1J", label: "1J" },
  { value: "5J", label: "5J" },
];
const RANGE_DAYS: Record<Range, number> = { "1M": 21, "6M": 126, "1J": 252, "5J": 1260 };

export function sliceRange(prices: PricePoint[], r: Range): PricePoint[] {
  return prices.slice(-RANGE_DAYS[r] - 1);
}

/** Thin out long series for rendering (keeps first and last point). */
export function thin<T>(arr: T[], max = 260): T[] {
  if (arr.length <= max) return arr;
  const step = (arr.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => arr[Math.round(i * step)]);
}

export function CompanyRow({ c, sub, right, className, spark = true }: { c: Company; sub?: string; right?: React.ReactNode; className?: string; spark?: boolean }) {
  const last = c.prices.slice(-22).map((p) => p.p);
  return (
    <Link href={`/aktie/${c.ticker}`} className={cx("flex items-center gap-3 rounded-[14px] px-2 py-2.5 transition-colors hover:bg-card2", className)}>
      <TickerMark ticker={c.ticker} size={38} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{c.name}</span>
        <span className="block truncate text-[13px] text-ink2">{sub ?? c.ticker}</span>
      </span>
      {right ?? (
        <>
          {spark && <Sparkline data={last} width={72} height={28} className="hidden sm:block" />}
          <span className="w-[88px] text-right">
            <span className="num block text-[15px] font-medium">{fmtMoney(c.price)}</span>
            <Delta value={c.change1d} className="text-[13px]" />
          </span>
        </>
      )}
    </Link>
  );
}

export function WatchButton({ ticker, className, withLabel }: { ticker: string; className?: string; withLabel?: boolean }) {
  const watching = useStore((s) => s.watchlist.includes(ticker));
  const toggle = useStore((s) => s.toggleWatch);
  const toast = useUI((s) => s.showToast);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        const r = toggle(ticker);
        if (!r.ok) toast(`Free-Plan: maximal ${FREE_LIMITS.watchlist} Aktien auf der Watchlist`);
        else toast(watching ? `${ticker} von der Watchlist entfernt` : `${ticker} zur Watchlist hinzugefügt`);
      }}
      aria-pressed={watching}
      aria-label={watching ? "Von Watchlist entfernen" : "Zur Watchlist hinzufügen"}
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full font-semibold transition-all active:scale-95",
        withLabel ? "px-4 py-2 text-[14px]" : "p-2",
        watching ? "bg-orange-fill/15 text-orange" : "bg-card2 text-ink hover:bg-card3",
        className,
      )}
    >
      <Star size={17} fill={watching ? "currentColor" : "none"} />
      {withLabel && (watching ? "Auf Watchlist" : "Beobachten")}
    </button>
  );
}

export function portfolioSeries(companies: Company[], positions: { ticker: string; shares: number }[], days: number) {
  const ref = companies[0]?.prices ?? [];
  const n = Math.min(days + 1, ref.length);
  const labels = ref.slice(-n).map((p) => p.d);
  const values = labels.map((_, i) =>
    positions.reduce((sum, pos) => {
      const c = companies.find((x) => x.ticker === pos.ticker);
      if (!c) return sum;
      return sum + c.prices[c.prices.length - n + i].p * pos.shares;
    }, 0),
  );
  return { labels, values };
}
