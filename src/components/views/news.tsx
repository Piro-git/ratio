"use client";

import Link from "next/link";
import { useState } from "react";
import { BellRing } from "lucide-react";
import { getCompany } from "@/lib/data/companies";
import { upcoming, type EventKind } from "@/lib/data/events";
import { NEWS, type Impact, type NewsTag } from "@/lib/data/news";
import { SECTORS } from "@/lib/data/specs";
import { useStore } from "@/lib/store";
import { EventList, NewsCard } from "../news-list";
import { Card, Chip, EmptyState, PageHeader, SectionTitle, Segmented } from "../ui";

type Scope = "fuer-dich" | "alle";

export function NewsView() {
  const watchlist = useStore((s) => s.watchlist);
  const positions = useStore((s) => s.positions);
  const followed = useStore((s) => s.followedSectors);
  const [scope, setScope] = useState<Scope>("fuer-dich");
  const [impact, setImpact] = useState<Impact | "alle">("alle");
  const [tag, setTag] = useState<NewsTag | "alle">("alle");
  const [kinds, setKinds] = useState<EventKind[]>(["earnings", "katalysator", "makro", "dividende"]);

  const mine = new Set([...watchlist, ...positions.map((p) => p.ticker)]);
  const relevant = (n: (typeof NEWS)[number]) =>
    n.tickers.some((t) => mine.has(t)) || n.sector === "makro" || followed.includes(n.sector);

  const items = NEWS.filter((n) => scope === "alle" || relevant(n))
    .filter((n) => impact === "alle" || n.impact === impact)
    .filter((n) => tag === "alle" || n.tag === tag);
  const tags = [...new Set(NEWS.map((n) => n.tag))];
  const events = upcoming((e) => kinds.includes(e.kind) && (scope === "alle" || !e.ticker || mine.has(e.ticker)), 40);

  return (
    <>
      <PageHeader
        title="News"
        sub="Meldungen zu deinen Aktien und Sektoren, jeweils mit Einordnung: Warum ist das wichtig und was bedeutet es für deine These?"
        action={<Segmented options={[{ value: "fuer-dich", label: "Für dich" }, { value: "alle", label: "Alle" }]} value={scope} onChange={setScope} label="Umfang" />}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <Chip active={impact === "alle" && tag === "alle"} onClick={() => { setImpact("alle"); setTag("alle"); }}>Alle</Chip>
            <Chip active={impact === "pos"} onClick={() => setImpact(impact === "pos" ? "alle" : "pos")}>Positiv</Chip>
            <Chip active={impact === "neg"} onClick={() => setImpact(impact === "neg" ? "alle" : "neg")}>Negativ</Chip>
            <span className="mx-1 w-px shrink-0 bg-line" />
            {tags.map((t) => (
              <Chip key={t} active={tag === t} onClick={() => setTag(tag === t ? "alle" : t)}>{t}</Chip>
            ))}
          </div>
          {scope === "fuer-dich" && (
            <p className="text-[13px] text-ink2">
              Basierend auf {mine.size} Aktien ({[...mine].map((t) => getCompany(t)?.ticker).join(", ")})
              {followed.length > 0 && ` und den Sektoren ${followed.map((s) => SECTORS[s].name).join(", ")}`}.{" "}
              <Link href="/portfolio" className="text-blue">Anpassen</Link>
            </p>
          )}
          {items.length === 0 ? (
            <Card><EmptyState title="Keine Meldungen" text="Für diese Filter gibt es keine Meldungen. Probier „Alle“." /></Card>
          ) : (
            items.map((n) => <NewsCard key={n.id} n={n} compact />)
          )}
        </div>

        <div className="space-y-5">
          <Card id="kalender" className="lg:sticky lg:top-6">
            <SectionTitle title="Kalender" />
            <div className="mb-3 flex flex-wrap gap-1.5">
              {(["earnings", "katalysator", "makro", "dividende"] as EventKind[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k])}
                  aria-pressed={kinds.includes(k)}
                  className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${kinds.includes(k) ? "bg-ink text-bg" : "bg-card2 text-ink2"}`}
                >
                  {{ earnings: "Zahlen", katalysator: "Katalysatoren", makro: "Makro", dividende: "Dividenden" }[k]}
                </button>
              ))}
            </div>
            <div className="max-h-[60vh] overflow-y-auto pr-1">
              <EventList events={events} />
            </div>
            <Link href="/profil#benachrichtigungen" className="mt-4 flex items-center gap-2 rounded-2xl bg-card2 px-3 py-2.5 text-[14px] font-medium hover:bg-card3">
              <BellRing size={16} className="text-blue" /> Erinnerungen vor Quartalszahlen einstellen
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
