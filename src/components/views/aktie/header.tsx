"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Columns3, Sparkles } from "lucide-react";
import { getCompany } from "@/lib/data/companies";
import { DEMO_TODAY, fmtDate, fmtMoney, fmtNum } from "@/lib/format";
import { FREE_LIMITS, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { WatchButton } from "../../stock";
import { cx, Delta, TickerMark } from "../../ui";

const TABS = [
  { seg: "", label: "Überblick" },
  { seg: "/finanzen", label: "Finanzen" },
  { seg: "/bewertung", label: "Bewertung" },
  { seg: "/news", label: "News" },
  { seg: "/these", label: "These" },
];

export function StockHeader({ ticker }: { ticker: string }) {
  const c = getCompany(ticker)!;
  const path = usePathname();
  const router = useRouter();
  const setAskContext = useUI((s) => s.setAskContext);
  const openAsk = useUI((s) => s.openAsk);
  const compare = useStore((s) => s.compare);
  const setCompare = useStore((s) => s.setCompare);
  const plan = useStore((s) => s.plan);
  const base = `/aktie/${c.ticker}`;

  useEffect(() => {
    setAskContext(c.ticker);
    return () => setAskContext(null);
  }, [c.ticker, setAskContext]);

  const prev = c.price / (1 + c.change1d);

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-start gap-4">
        <TickerMark ticker={c.ticker} size={56} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-ink2">
            {c.ticker} · {c.sectorName} · {c.industry}
          </p>
          <h1 className="text-[30px] font-bold leading-tight md:text-[36px]">{c.name}</h1>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
            <span className="num text-[28px] font-semibold">{fmtMoney(c.price)}</span>
            <span className="text-[16px]">
              <Delta value={c.change1d} />{" "}
              <span className="num text-ink2">({c.price - prev >= 0 ? "+" : "−"}{fmtNum(Math.abs(c.price - prev), 2)} $)</span>
            </span>
            <span className="text-[13px] text-ink3">Schlusskurs {fmtDate(DEMO_TODAY)} · Demo</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <WatchButton ticker={c.ticker} withLabel />
          <button
            onClick={() => {
              const max = plan === "free" ? FREE_LIMITS.compare : 4;
              const next = [c.ticker, ...compare.filter((t) => t !== c.ticker)].slice(0, max);
              setCompare(next);
              router.push("/vergleich");
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-card2 px-4 py-2 text-[14px] font-semibold hover:bg-card3"
          >
            <Columns3 size={17} /> Vergleichen
          </button>
          <button onClick={() => openAsk()} aria-label={`Frag Ratio zu ${c.name}`} className="rounded-full bg-[#5e5ce6]/12 p-2 text-[#5e5ce6] hover:bg-[#5e5ce6]/20">
            <Sparkles size={18} />
          </button>
        </div>
      </div>

      <nav aria-label="Bereiche der Aktie" className="no-scrollbar -mx-4 mt-5 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0">
        {TABS.map((t) => {
          const href = base + t.seg;
          const active = t.seg === "" ? path === base : path?.startsWith(href);
          return (
            <Link
              key={t.seg}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "relative shrink-0 px-3 pb-3 pt-1 text-[15px] font-medium transition-colors",
                active ? "text-ink" : "text-ink2 hover:text-ink",
              )}
            >
              {t.label}
              {active && <span className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-blue" />}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function HeaderSkeleton() {
  return (
    <div className="mb-6 animate-pulse">
      <div className="flex gap-4">
        <div className="h-14 w-14 rounded-2xl bg-card2" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-40 rounded bg-card2" />
          <div className="h-8 w-64 rounded bg-card2" />
          <div className="h-7 w-48 rounded bg-card2" />
        </div>
      </div>
      <div className="mt-6 h-9 border-b border-line" />
    </div>
  );
}

export function ViewSkeleton() {
  return (
    <div className="grid animate-pulse gap-5 lg:grid-cols-3">
      <div className="h-80 rounded-[20px] bg-card2 lg:col-span-2" />
      <div className="h-80 rounded-[20px] bg-card2" />
    </div>
  );
}
