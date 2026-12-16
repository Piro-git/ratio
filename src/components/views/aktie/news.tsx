"use client";

import { Sparkles } from "lucide-react";
import { getCompany } from "@/lib/data/companies";
import { upcoming } from "@/lib/data/events";
import { newsFor } from "@/lib/data/news";
import { useUI } from "@/lib/ui";
import { EventList, NewsCard } from "../../news-list";
import { Card, EmptyState, SectionTitle } from "../../ui";

export function StockNewsView({ ticker }: { ticker: string }) {
  const c = getCompany(ticker)!;
  const openAsk = useUI((s) => s.openAsk);
  const news = newsFor(c.ticker);
  const events = upcoming((e) => e.ticker === c.ticker || e.kind === "makro", 12);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {news.length === 0 ? (
          <Card><EmptyState title="Keine Meldungen" text={`Im Demo-Feed gibt es aktuell keine Meldungen zu ${c.name}.`} /></Card>
        ) : (
          news.map((n) => <NewsCard key={n.id} n={n} />)
        )}
      </div>
      <div className="space-y-5">
        <Card className="bg-gradient-to-br from-[#0a84ff]/[0.07] to-[#5e5ce6]/[0.09]">
          <p className="flex items-center gap-2 text-[17px] font-semibold"><Sparkles size={18} className="text-[#5e5ce6]" /> Was bedeutet das?</p>
          <p className="mt-2 text-[14px] text-ink2">Frag Ratio fasst die Meldungen zusammen und ordnet sie für {c.name} ein.</p>
          <button onClick={() => openAsk(`Was gibt es Neues bei ${c.name}?`)} className="mt-4 rounded-full bg-card px-4 py-2 text-[14px] font-semibold text-blue shadow-[var(--shadow)]">
            Zusammenfassen lassen
          </button>
        </Card>
        <Card>
          <SectionTitle title="Termine" />
          <EventList events={events} />
        </Card>
      </div>
    </div>
  );
}
