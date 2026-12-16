"use client";

import { Sparkles } from "lucide-react";
import { getCompany } from "@/lib/data/companies";
import { upcoming } from "@/lib/data/events";
import { newsFor } from "@/lib/data/news";
import { useUI } from "@/lib/ui";
import { EventList, NewsCard } from "../../news-list";
import { Button, Card, EmptyState } from "../../ui";

export function StockNewsView({ ticker }: { ticker: string }) {
  const c = getCompany(ticker)!;
  const openAsk = useUI((s) => s.openAsk);
  const news = newsFor(c.ticker);
  const events = upcoming((e) => e.ticker === c.ticker || e.kind === "makro", 12);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div className="space-y-3">
        {news.length === 0 ? (
          <Card><EmptyState title="Keine Meldungen" text={`Im Demo-Feed gibt es aktuell keine Meldungen zu ${c.name}.`} /></Card>
        ) : (
          news.map((n) => <NewsCard key={n.id} n={n} />)
        )}
      </div>
      <aside className="space-y-4 lg:sticky lg:top-[72px] lg:self-start">
        <Card title="Einordnung" sub={`Frag Ratio fasst die ${news.length} Meldungen zusammen und erklärt, was sie für ${c.name} bedeuten.`}>
          <Button variant="secondary" size="sm" onClick={() => openAsk(`Was gibt es Neues bei ${c.name}?`)}>
            <Sparkles size={14} /> Zusammenfassen lassen
          </Button>
        </Card>
        <Card title="Termine">
          <EventList events={events} />
        </Card>
      </aside>
    </div>
  );
}
