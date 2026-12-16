"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Columns2, Sparkles } from "lucide-react";
import { getCompany } from "@/lib/data/companies";
import { DEMO_TODAY, fmtDate, fmtMoney, fmtNum } from "@/lib/format";
import { FREE_LIMITS, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { WatchButton } from "../../stock";
import { Button, Delta, SubNav } from "../../ui";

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
  const diff = c.price - prev;

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-ink2">
            <span className="ticker text-[13px] text-ink">{c.ticker}</span>
            <span aria-hidden>·</span>
            <span>{c.sectorName}</span>
            <span aria-hidden>·</span>
            <span>{c.industry}</span>
          </p>
          <h1 className="mt-1 text-[30px] font-bold leading-[1.1] md:text-[34px]">{c.name}</h1>
          <p className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="num text-[26px] font-semibold tracking-[-0.025em]">{fmtMoney(c.price)}</span>
            <span className="text-[14.5px]">
              <Delta value={c.change1d} />{" "}
              <span className="num text-ink2">({diff >= 0 ? "+" : "−"}{fmtNum(Math.abs(diff), 2)} $) heute</span>
            </span>
            <span className="text-[12px] text-ink2">Schlusskurs {fmtDate(DEMO_TODAY)} · Demo</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <WatchButton ticker={c.ticker} withLabel />
          <Button
            variant="secondary"
            onClick={() => {
              const max = plan === "free" ? FREE_LIMITS.compare : 4;
              const next = [c.ticker, ...compare.filter((t) => t !== c.ticker)].slice(0, max);
              setCompare(next);
              router.push("/maerkte/vergleich");
            }}
          >
            <Columns2 size={16} /> Vergleichen
          </Button>
          <button
            onClick={() => openAsk()}
            aria-label={`Frag Ratio zu ${c.name}`}
            title="Frag Ratio"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-card2 text-ink transition-colors hover:bg-card3"
          >
            <Sparkles size={17} />
          </button>
        </div>
      </div>

      <SubNav
        className="mt-6"
        label="Bereiche der Aktie"
        items={TABS.map((t) => ({ href: base + t.seg, label: t.label }))}
        active={TABS.map((t) => base + t.seg).find((h) => (h === base ? path === base : path?.startsWith(h))) ?? null}
      />
    </div>
  );
}

export function HeaderSkeleton() {
  return (
    <div className="mb-6 animate-pulse">
      <div className="h-4 w-56 rounded-full bg-card2" />
      <div className="mt-3 h-8 w-52 rounded-full bg-card2" />
      <div className="mt-3 h-7 w-64 rounded-full bg-card2" />
      <div className="mt-6 h-9 w-[420px] max-w-full rounded-[10px] bg-card2" />
    </div>
  );
}

export function ViewSkeleton() {
  return (
    <div className="grid animate-pulse gap-4 lg:grid-cols-3">
      <div className="h-80 rounded-[18px] bg-card2 lg:col-span-2" />
      <div className="h-80 rounded-[18px] bg-card2" />
    </div>
  );
}
