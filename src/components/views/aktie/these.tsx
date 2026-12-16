"use client";

import { useState } from "react";
import { CalendarClock, Plus, RotateCcw, Trash } from "lucide-react";
import { getCompany } from "@/lib/data/companies";
import { upcoming } from "@/lib/data/events";
import { DEMO_TODAY, daysBetween, fmtDate, fmtNum, inDays } from "@/lib/format";
import { RATING_LABELS, ratingScore, suggestedRatings, suggestedThesis, type Kpi, type RatingKey, type Ratings } from "@/lib/insights";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { EventList } from "../../news-list";
import { Button, Card, cx, PlusBadge, Segmented, Slider, UpgradeHint } from "../../ui";

export function TheseView({ ticker }: { ticker: string }) {
  const c = getCompany(ticker)!;
  const plan = useStore((s) => s.plan);
  const savedThesis = useStore((s) => s.theses[c.ticker]);
  const setThesis = useStore((s) => s.setThesis);
  const savedRatings = useStore((s) => s.ratings[c.ticker]);
  const setRatings = useStore((s) => s.setRatings);
  const toast = useUI((s) => s.showToast);
  const thesis = savedThesis ?? suggestedThesis(c);
  const ratings = savedRatings ?? suggestedRatings(c);
  const score = ratingScore(ratings);
  const [draft, setDraft] = useState<string | null>(null);
  const [newKpi, setNewKpi] = useState("");
  const d = daysBetween(DEMO_TODAY, c.nextEarnings);
  const catalysts = upcoming((e) => e.ticker === c.ticker && (e.kind === "katalysator" || e.kind === "earnings"), 8);

  const saveThesis = (patch: Partial<typeof thesis>) => setThesis(c.ticker, { ...thesis, ...patch, updated: DEMO_TODAY });
  const setKpi = (k: Kpi) => saveThesis({ kpis: thesis.kpis.map((x) => (x.id === k.id ? k : x)) });
  const done = thesis.kpis.filter((k) => k.status === "erfüllt").length;
  const missed = thesis.kpis.filter((k) => k.status === "verfehlt").length;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {plan === "free" && (
        <div className="lg:col-span-3">
          <UpgradeHint text="Thesen, Ratings und Earnings-Checklisten sind Teil von Plus. Im Prototyp kannst du alles ausprobieren." />
        </div>
      )}

      <Card
        className="lg:col-span-2"
        title="Meine Investment-These"
        sub={thesis.updated ? `Zuletzt geändert am ${fmtDate(thesis.updated)}` : "Warum du die Aktie besitzt oder beobachtest"}
      >
        {draft == null ? (
          <>
            {thesis.text ? (
              <p className="whitespace-pre-line text-[16px] leading-relaxed tracking-[-0.01em]">{thesis.text}</p>
            ) : (
              <p className="text-[14px] leading-relaxed text-ink2">
                Warum besitzt oder beobachtest du {c.name}? Schreib in zwei, drei Sätzen auf, was passieren muss, damit sich die Aktie für dich lohnt. Vor jeden Quartalszahlen prüfst du sie hier.
              </p>
            )}
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => setDraft(thesis.text)}>
              {thesis.text ? "Bearbeiten" : "These schreiben"}
            </Button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveThesis({ text: draft.trim() });
              setDraft(null);
              toast("These gespeichert");
            }}
          >
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={6}
              autoFocus
              aria-label="Investment-These"
              placeholder={`Ich glaube an ${c.name}, weil …`}
              className="w-full resize-y rounded-[14px] border border-line-strong bg-card p-4 text-[15px] leading-relaxed outline-none transition-colors focus:border-blue"
            />
            <div className="mt-3 flex gap-2">
              <Button type="submit" size="sm">Speichern</Button>
              <Button variant="secondary" size="sm" onClick={() => setDraft(null)}>Abbrechen</Button>
            </div>
          </form>
        )}
      </Card>

      <Card title="Investment-Rating" sub="Durchschnitt deiner acht Einschätzungen" bodyClassName="flex flex-col items-center">
        <Radar ratings={ratings} />
        <p className="num mt-1 text-[40px] font-semibold leading-none tracking-[-0.03em]">
          {fmtNum(Math.round(score * 2) / 2, score % 1 ? 1 : 0)}
          <span className="text-[17px] font-medium tracking-normal text-ink2"> / 10</span>
        </p>
      </Card>

      <Card
        className="lg:col-span-2"
        title="Earnings-Checkliste"
        sub={`Woran misst du die Zahlen am ${fmtDate(c.nextEarnings)}? Nach der Veröffentlichung hakst du ab.${thesis.kpis.length > 0 ? ` ${done} erfüllt, ${missed} verfehlt, ${thesis.kpis.length - done - missed} offen.` : ""}`}
        action={
          <span className="flex items-center gap-1.5 rounded-full bg-card2 px-2.5 py-1 text-[12.5px] font-medium">
            <CalendarClock size={13} className="text-blue" /> Zahlen {inDays(d)}
          </span>
        }
      >
        <ul className="space-y-2 pt-1">
          {thesis.kpis.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-3 rounded-[14px] border border-line px-4 py-2.5">
              <span className={cx("h-2 w-2 shrink-0 rounded-full", k.status === "erfüllt" ? "bg-green-fill" : k.status === "verfehlt" ? "bg-red-fill" : "bg-card3")} aria-hidden />
              <span className="min-w-0 flex-1 text-[14px] font-medium">{k.label}</span>
              <Segmented
                size="sm"
                options={[{ value: "offen", label: "Offen" }, { value: "erfüllt", label: "Erfüllt" }, { value: "verfehlt", label: "Verfehlt" }]}
                value={k.status}
                onChange={(v) => setKpi({ ...k, status: v })}
                label={`Status ${k.label}`}
              />
              <button onClick={() => saveThesis({ kpis: thesis.kpis.filter((x) => x.id !== k.id) })} aria-label="KPI entfernen" className="grid h-8 w-8 place-items-center rounded-full text-ink2 transition-colors hover:bg-card2 hover:text-red">
                <Trash size={15} />
              </button>
            </li>
          ))}
        </ul>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newKpi.trim()) return;
            saveThesis({ kpis: [...thesis.kpis, { id: `k${Date.now().toString(36)}`, label: newKpi.trim(), status: "offen" }] });
            setNewKpi("");
          }}
        >
          <input
            value={newKpi}
            onChange={(e) => setNewKpi(e.target.value)}
            placeholder="z. B. Operative Marge über 30 %"
            aria-label="Neuer KPI"
            className="h-10 min-w-0 flex-1 rounded-full border border-line-strong bg-card px-4 text-[14px] outline-none transition-colors focus:border-blue"
          />
          <Button type="submit" disabled={!newKpi.trim()}><Plus size={15} /> KPI</Button>
        </form>
      </Card>

      <Card
        title="Deine Einschätzung"
        action={savedRatings ? <Button variant="secondary" size="sm" onClick={() => setRatings(c.ticker, suggestedRatings(c))}><RotateCcw size={13} /> Zurücksetzen</Button> : plan === "free" ? <PlusBadge /> : null}
      >
        <div className="space-y-2.5">
          {(Object.keys(RATING_LABELS) as RatingKey[]).map((k) => (
            <Slider
              key={k}
              label={RATING_LABELS[k]}
              value={ratings[k]}
              min={1}
              max={10}
              step={0.5}
              onChange={(v) => setRatings(c.ticker, { ...ratings, [k]: v })}
              format={(v) => fmtNum(v, v % 1 ? 1 : 0)}
              fill={ratings[k] >= 7 ? "var(--green-fill)" : ratings[k] >= 5 ? "var(--orange-fill)" : "var(--red-fill)"}
            />
          ))}
        </div>
        <p className="mt-3 text-[12px] text-ink2">{c.ticker === "GOOGL" && !savedRatings ? "Startwerte aus deiner eigenen Analyse." : "Startwerte aus den Kennzahlen abgeleitet. Passe sie an deine Sicht an."}</p>
      </Card>

      <Card className="lg:col-span-3" title="Katalysatoren">
        {catalysts.length ? <EventList events={catalysts} /> : <p className="text-[14px] text-ink2">Keine bekannten Katalysatoren im Demo-Kalender.</p>}
      </Card>
    </div>
  );
}

function Radar({ ratings, size = 230 }: { ratings: Ratings; size?: number }) {
  const keys = Object.keys(RATING_LABELS) as RatingKey[];
  const cx0 = size / 2;
  const r = size / 2 - 34;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / keys.length - Math.PI / 2;
    return [cx0 + Math.cos(a) * r * (v / 10), cx0 + Math.sin(a) * r * (v / 10)];
  };
  const poly = keys.map((k, i) => pt(i, ratings[k]).join(",")).join(" ");
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} overflow="visible" className="my-2" role="img" aria-label="Rating als Netzdiagramm">
      {[2.5, 5, 7.5, 10].map((v) => (
        <polygon key={v} points={keys.map((_, i) => pt(i, v).join(",")).join(" ")} fill="none" stroke="var(--line)" />
      ))}
      {keys.map((_, i) => {
        const [x, y] = pt(i, 10);
        return <line key={i} x1={cx0} y1={cx0} x2={x} y2={y} stroke="var(--line)" />;
      })}
      <polygon points={poly} fill="var(--blue)" fillOpacity={0.12} stroke="var(--blue)" strokeWidth={1.75} strokeLinejoin="round" />
      {keys.map((k, i) => {
        const [x, y] = pt(i, 12.4);
        return (
          <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={10.5} fill="var(--ink2)">
            {RATING_LABELS[k].replace("-Qualität", "")}
          </text>
        );
      })}
    </svg>
  );
}
