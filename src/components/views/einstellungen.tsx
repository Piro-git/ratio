"use client";

import { useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { FREE_LIMITS, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Button, cx, PageHeader, PlusBadge, Segmented, Toggle } from "../ui";

const FEATURES: { label: string; free: string | boolean; plus: string | boolean; pro: string | boolean }[] = [
  { label: "Aktienseiten & die fünf Fragen", free: true, plus: true, pro: true },
  { label: "Watchlist", free: `${FREE_LIMITS.watchlist} Aktien`, plus: "unbegrenzt", pro: "unbegrenzt" },
  { label: "Bewertungslabor", free: true, plus: true, pro: true },
  { label: "Aktien vergleichen", free: `${FREE_LIMITS.compare} Aktien`, plus: "bis zu 4", pro: "bis zu 4" },
  { label: "Frag Ratio", free: `${FREE_LIMITS.askPerDay} Fragen/Tag`, plus: "100 Fragen/Tag", pro: "unbegrenzt" },
  { label: "Szenario-Planer & Thesen", free: false, plus: true, pro: true },
  { label: "News-Einordnung & Hinweise", free: "Basis", plus: true, pro: true },
  { label: "Lektionen DCF & Compounding", free: false, plus: true, pro: true },
  { label: "DCF-Baukasten & Screener-Hinweise", free: false, plus: false, pro: true },
];

/** Grouped inset list, as in system settings. */
function Group({ id, title, footer, children }: { id?: string; title: string; footer?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="mb-2 px-1 text-[13px] font-medium text-ink2">{title}</h2>
      <div className="card divide-y divide-line overflow-hidden">{children}</div>
      {footer && <p className="mt-2 px-1 text-[12.5px] leading-snug text-ink2">{footer}</p>}
    </section>
  );
}

function Row({ label, sub, children, className }: { label: ReactNode; sub?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cx("flex min-h-[52px] items-center justify-between gap-4 px-4 py-3", className)}>
      <div className="min-w-0">
        <p className="text-[14.5px] font-medium">{label}</p>
        {sub && <p className="mt-0.5 text-[13px] text-ink2">{sub}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}

export function EinstellungenView() {
  const plan = useStore((s) => s.plan);
  const setPlan = useStore((s) => s.setPlan);
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const notifications = useStore((s) => s.notifications);
  const setNotification = useStore((s) => s.setNotification);
  const reset = useStore((s) => s.reset);
  const toast = useUI((s) => s.showToast);
  const [billing, setBilling] = useState<"monat" | "jahr">("jahr");
  const [confirm, setConfirm] = useState(false);

  const cell = (v: string | boolean) =>
    v === true ? <Check size={16} className="mx-auto text-ink" strokeWidth={2.4} aria-label="enthalten" /> : v === false ? <span className="text-ink3" aria-label="nicht enthalten">–</span> : <span className="text-[13px]">{v}</span>;

  return (
    <div className="mx-auto max-w-[760px]">
      <PageHeader title="Einstellungen" />

      <div className="space-y-8">
        <Group title="Konto" footer="Im Prototyp gibt es noch keinen Login. Watchlist, Positionen und Notizen werden nur in diesem Browser gespeichert.">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-card3 text-[17px] font-semibold">D</span>
            <div className="flex-1">
              <p className="text-[15px] font-semibold">Demo-Konto</p>
              <p className="flex items-center gap-1.5 text-[13px] text-ink2">{plan === "plus" ? <><PlusBadge /> aktiv</> : "Free-Plan"}</p>
            </div>
          </div>
        </Group>

        <Group
          id="abo"
          title="Abo"
          footer="Demo: Es wird nichts abgerechnet. In der echten App läuft die Zahlung über einen Zahlungsanbieter und ist jederzeit kündbar."
        >
          <div className="p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-[14.5px] font-medium">Pläne</p>
              <Segmented size="sm" options={[{ value: "monat", label: "Monatlich" }, { value: "jahr", label: "Jährlich" }]} value={billing} onChange={setBilling} label="Abrechnung" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <PlanCard
                name="Free"
                price="0 €"
                sub="dauerhaft"
                active={plan === "free"}
                action={plan === "plus" ? <Button variant="secondary" size="sm" onClick={() => { setPlan("free"); toast("Zurück im Free-Plan"); }}>Zu Free wechseln</Button> : null}
              />
              <PlanCard
                name="Plus"
                price={billing === "monat" ? "9,99 €" : "89 €"}
                sub={billing === "monat" ? "pro Monat" : "pro Jahr · 26 % günstiger"}
                active={plan === "plus"}
                action={plan === "free" ? <Button size="sm" onClick={() => { setPlan("plus"); toast("Plus aktiviert (Demo, keine Zahlung)"); }}>14 Tage kostenlos testen</Button> : null}
              />
              <PlanCard name="Pro" price="24,99 €" sub="pro Monat · ab Mai 2027" muted action={<span className="text-[13px] text-ink2">Warteliste</span>} />
            </div>
          </div>
          <div className="thin-scrollbar overflow-x-auto">
            <table className="data-table min-w-[480px]">
              <thead>
                <tr>
                  <th>Funktion</th>
                  <th className="text-center">Free</th>
                  <th className="text-center">Plus</th>
                  <th className="text-center">Pro</th>
                </tr>
              </thead>
              <tbody>
                {FEATURES.map((f) => (
                  <tr key={f.label}>
                    <td>{f.label}</td>
                    <td className="text-center">{cell(f.free)}</td>
                    <td className="text-center">{cell(f.plus)}</td>
                    <td className="text-center">{cell(f.pro)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Group>

        <Group title="Erklärungen" footer="Darstellung (hell oder dunkel) folgt deiner Systemeinstellung.">
          <Row
            label="Erklärmodus"
            sub={mode === "einsteiger" ? "Weniger Kennzahlen, mehr Erklärungen in ganzen Sätzen." : "Alle Kennzahlen, Formeln im Glossar und zusätzliche Tabellen."}
          >
            <Segmented size="sm" options={[{ value: "einsteiger", label: "Einsteiger" }, { value: "profi", label: "Profi" }]} value={mode} onChange={setMode} label="Erklärmodus" />
          </Row>
        </Group>

        <Group id="benachrichtigungen" title="Benachrichtigungen">
          {([
            ["earnings", "Vor Quartalszahlen", "Einen Tag vorher, mit deinen Kennzahlen aus der Checkliste"],
            ["news", "Wichtige News", "Nur zu deinen Aktien und Sektoren"],
            ["price", "Kursbewegungen", "Ab ±5 % an einem Tag"],
            ["weekly", "Wochenrückblick", "Sonntags per E-Mail"],
          ] as const).map(([k, label, sub]) => (
            <Row key={k} label={label} sub={sub}>
              <Toggle checked={notifications[k]} onChange={(v) => setNotification(k, v)} label={label} />
            </Row>
          ))}
        </Group>

        <Group title="Rechtliches">
          <Row label="Keine Anlageberatung" sub="Ratio erklärt Kennzahlen und ordnet Nachrichten ein. Die App gibt keine Kauf- oder Verkaufsempfehlungen und berücksichtigt nicht deine persönliche Situation." />
          <Row label="Demo-Daten" sub="Kurse, Finanzzahlen, Termine und Meldungen sind illustrativ, teils erfunden und nicht aktuell. In der echten App kommen sie von lizenzierten Datenanbietern." />
          <Row label="KI" sub="Antworten von Frag Ratio formuliert später ein Sprachmodell. Zahlen berechnet immer die Kennzahlen-Engine, nie das Modell." />
        </Group>

        <Group title="Daten" footer="Setzt Watchlist, Positionen, Thesen, Bewertungen und Lernfortschritt auf den Demo-Stand zurück.">
          <Row label="Auf Demo-Stand zurücksetzen">
            {confirm ? (
              <span className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => setConfirm(false)}>Abbrechen</Button>
                <Button variant="danger" size="sm" onClick={() => { reset(); setConfirm(false); toast("Demo-Stand wiederhergestellt"); }}>Zurücksetzen</Button>
              </span>
            ) : (
              <Button variant="danger" size="sm" onClick={() => setConfirm(true)}>Zurücksetzen …</Button>
            )}
          </Row>
        </Group>
      </div>
    </div>
  );
}

function PlanCard({ name, price, sub, active, muted, action }: { name: string; price: string; sub: string; active?: boolean; muted?: boolean; action?: ReactNode }) {
  return (
    <div className={cx("flex flex-col rounded-[14px] border p-4", active ? "border-blue ring-1 ring-blue" : "border-line", muted && "opacity-70")}>
      <div className="flex items-center gap-2">
        <p className="text-[15px] font-semibold">{name}</p>
        {active && <span className="rounded-full bg-blue/10 px-2 py-0.5 text-[11px] font-medium text-blue">Aktuell</span>}
      </div>
      <p className="num mt-2 text-[22px] font-semibold tracking-[-0.02em]">{price}</p>
      <p className="text-[12.5px] text-ink2">{sub}</p>
      <div className="mt-3 min-h-8">{action}</div>
    </div>
  );
}
