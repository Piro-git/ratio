"use client";

import Link from "next/link";
import { useState } from "react";
import { BellRing } from "lucide-react";
import { upcoming, type EventKind } from "@/lib/data/events";
import { NEWS, type Impact, type NewsTag } from "@/lib/data/news";
import { SECTORS, type SectorId } from "@/lib/data/specs";
import { useStore } from "@/lib/store";
import { EventList, NewsCard } from "../news-list";
import { Card, Chip, cx, EmptyState, PageHeader, Segmented } from "../ui";

type Scope = "fuer-dich" | "alle";

const KINDS: { k: EventKind; label: string }[] = [
  { k: "earnings", label: "Zahlen" },
  { k: "katalysator", label: "Katalysatoren" },
  { k: "makro", label: "Makro" },
  { k: "dividende", label: "Dividenden" },
];

export function NewsView() {
  const watchlist = useStore((s) => s.watchlist);
  const positions = useStore((s) => s.positions);
  const followed = useStore((s) => s.followedSectors);
  const toggleSector = useStore((s) => s.toggleSector);
  const [scope, setScope] = useState<Scope>("fuer-dich");
  const [impact, setImpact] = useState<Impact | "alle">("alle");
  const [tag, setTag] = useState<NewsTag | "alle">("alle");
  const [kinds, setKinds] = useState<EventKind[]>(["earnings", "katalysator", "makro", "dividende"]);

  const mine = new Set([...watchlist, ...positions.map((p) => p.ticker)]);
  const relevant = (n: (typeof NEWS)[number]) => n.tickers.some((t) => mine.has(t)) || n.sector === "makro" || followed.includes(n.sector);

  const items = NEWS.filter((n) => scope === "alle" || relevant(n))
    .filter((n) => impact === "alle" || n.impact === impact)
    .filter((n) => tag === "alle" || n.tag === tag);
  const tags = [...new Set(NEWS.map((n) => n.tag))];
  const events = upcoming((e) => kinds.includes(e.kind) && (scope === "alle" || !e.ticker || mine.has(e.ticker)), 40);

  return (
    <>
      <PageHeader
        title="News"
        sub="Jede Meldung mit Einordnung: warum sie wichtig ist und was sie für deine These bedeutet."
        action={<Segmented options={[{ value: "fuer-dich", label: "Für dich" }, { value: "alle", label: "Alle" }]} value={scope} onChange={setScope} label="Umfang" />}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-3">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <Chip active={impact === "alle" && tag === "alle"} onClick={() => { setImpact("alle"); setTag("alle"); }}>Alle</Chip>
            <Chip active={impact === "pos"} onClick={() => setImpact(impact === "pos" ? "alle" : "pos")}>Positiv</Chip>
            <Chip active={impact === "neg"} onClick={() => setImpact(impact === "neg" ? "alle" : "neg")}>Negativ</Chip>
            <span className="mx-1 w-px shrink-0 self-stretch bg-line-strong" />
            {tags.map((t) => (
              <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? "alle" : t)}>{t}</Chip>
            ))}
          </div>
          {scope === "fuer-dich" && (
            <p className="pb-1 text-[13px] text-ink2">
              Zu {mine.size} Aktien aus Depot und Watchlist{followed.length > 0 && ` und ${followed.length} Sektoren`} sowie Makro-Themen.
            </p>
          )}
          {items.length === 0 ? (
            <Card><EmptyState title="Keine Meldungen" text="Für diese Filter gibt es keine Meldungen. Probier „Alle“." /></Card>
          ) : (
            items.map((n) => <NewsCard key={n.id} n={n} compact />)
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-16 lg:self-start">
          <Card id="kalender" title="Kalender" className="scroll-mt-20">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {KINDS.map(({ k, label }) => (
                <button
                  key={k}
                  onClick={() => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k])}
                  aria-pressed={kinds.includes(k)}
                  className={cx("h-7 rounded-full px-2.5 text-[12px] font-medium transition-colors", kinds.includes(k) ? "bg-ink text-bg" : "bg-card2 text-ink2 hover:text-ink")}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="thin-scrollbar -mr-2 max-h-[46vh] overflow-y-auto pr-2">
              <EventList events={events} />
            </div>
            <Link href="/einstellungen#benachrichtigungen" className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[13px] font-medium text-blue hover:underline">
              <BellRing size={14} /> Erinnerung vor Quartalszahlen
            </Link>
          </Card>

          <Card title="Sektoren folgen" sub="Meldungen aus diesen Sektoren erscheinen unter „Für dich“.">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SECTORS) as SectorId[]).map((s) => (
                <Chip key={s} active={followed.includes(s)} onClick={() => toggleSector(s)}>
                  {SECTORS[s].name}
                </Chip>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}
