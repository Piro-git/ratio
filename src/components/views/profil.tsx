"use client";

import { useState } from "react";
import { Check, CircleUser, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { FREE_LIMITS, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Button, Card, cx, PageHeader, PlusBadge, SectionTitle, Segmented, Toggle } from "../ui";

const FEATURES: { label: string; free: string | boolean; plus: string | boolean; pro: string | boolean }[] = [
  { label: "Unternehmensseiten & fünf Fragen", free: true, plus: true, pro: true },
  { label: "Watchlist", free: `${FREE_LIMITS.watchlist} Aktien`, plus: "unbegrenzt", pro: "unbegrenzt" },
  { label: "Bewertungslabor", free: true, plus: true, pro: true },
  { label: "Aktien vergleichen", free: `${FREE_LIMITS.compare} Aktien`, plus: "bis zu 4", pro: "bis zu 4" },
  { label: "Frag Ratio", free: `${FREE_LIMITS.askPerDay} Fragen/Tag`, plus: "100 Fragen/Tag", pro: "unbegrenzt" },
  { label: "Szenario-Planer & Thesen", free: false, plus: true, pro: true },
  { label: "News-Einordnung & Alerts", free: "Basis", plus: true, pro: true },
  { label: "Lektionen DCF & Compounding", free: false, plus: true, pro: true },
  { label: "DCF-Baukasten & Screener-Alarme", free: false, plus: false, pro: true },
];

export function ProfilView() {
  const plan = useStore((s) => s.plan);
  const setPlan = useStore((s) => s.setPlan);
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const notifications = useStore((s) => s.notifications);
  const setNotification = useStore((s) => s.setNotification);
  const reset = useStore((s) => s.reset);
  const toast = useUI((s) => s.showToast);
  const [billing, setBilling] = useState<"monat" | "jahr">("jahr");
  const [confirm, setConfirm] = useState(false);

  const cell = (v: string | boolean) =>
    v === true ? <Check size={17} className="mx-auto text-green" strokeWidth={2.6} /> : v === false ? <span className="text-ink3">–</span> : <span className="text-[13px]">{v}</span>;

  return (
    <>
      <PageHeader title="Profil" sub="Abo, Darstellung und Benachrichtigungen." />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex items-center gap-4">
            <CircleUser size={56} strokeWidth={1.2} className="text-ink2" />
            <div>
              <p className="text-[19px] font-semibold">Demo-Nutzer</p>
              <p className="flex items-center gap-2 text-[14px] text-ink2">{plan === "plus" ? <><PlusBadge /> aktiv</> : "Free-Plan"}</p>
            </div>
          </div>
          <p className="mt-4 rounded-2xl bg-card2 px-3 py-2.5 text-[13px] text-ink2">
            Im Prototyp gibt es noch keinen Login. Deine Watchlist, Positionen und Notizen werden nur in diesem Browser gespeichert.
          </p>
        </Card>

        <Card id="abo" className="lg:col-span-2">
          <SectionTitle title="Abo" action={<Segmented size="sm" options={[{ value: "monat", label: "Monatlich" }, { value: "jahr", label: "Jährlich" }]} value={billing} onChange={setBilling} label="Abrechnung" />} />
          <div className="grid gap-3 sm:grid-cols-3">
            <PlanCard name="Free" price="0 €" sub="für immer" active={plan === "free"} action={plan === "plus" ? <Button variant="secondary" size="sm" onClick={() => { setPlan("free"); toast("Zurück im Free-Plan"); }}>Wechseln</Button> : null} />
            <PlanCard
              name="Plus"
              highlight
              price={billing === "monat" ? "9,99 €" : "89 €"}
              sub={billing === "monat" ? "pro Monat" : "pro Jahr · spart 26 %"}
              active={plan === "plus"}
              action={plan === "free" ? <Button size="sm" onClick={() => { setPlan("plus"); toast("Plus aktiviert (Demo, keine Zahlung)"); }}>14 Tage testen</Button> : null}
            />
            <PlanCard name="Pro" price="24,99 €" sub="pro Monat · ab Mai 2027" muted action={<span className="text-[13px] text-ink2">Warteliste</span>} />
          </div>
          <div className="-mx-2 mt-5 overflow-x-auto">
            <table className="w-full min-w-[480px] text-[14px]">
              <thead>
                <tr className="text-[12px] text-ink2">
                  <th className="px-2 pb-2 text-left font-medium">Funktion</th>
                  <th className="px-2 pb-2 font-medium">Free</th>
                  <th className="px-2 pb-2 font-medium">Plus</th>
                  <th className="px-2 pb-2 font-medium">Pro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {FEATURES.map((f) => (
                  <tr key={f.label}>
                    <td className="px-2 py-2">{f.label}</td>
                    <td className="px-2 py-2 text-center">{cell(f.free)}</td>
                    <td className="px-2 py-2 text-center">{cell(f.plus)}</td>
                    <td className="px-2 py-2 text-center">{cell(f.pro)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] text-ink3">Demo: Es wird nichts abgerechnet. In der echten App läuft die Zahlung über einen Zahlungsanbieter, kündbar jederzeit.</p>
        </Card>

        <Card>
          <SectionTitle title="Erklärmodus" />
          <Segmented options={[{ value: "einsteiger", label: "Einsteiger" }, { value: "profi", label: "Profi" }]} value={mode} onChange={setMode} label="Modus" />
          <p className="mt-3 text-[14px] text-ink2">
            {mode === "einsteiger"
              ? "Einsteiger: weniger Kennzahlen, mehr Erklärungen in ganzen Sätzen."
              : "Profi: alle Kennzahlen, Formeln im Glossar und zusätzliche Tabellen."}
          </p>
        </Card>

        <Card>
          <SectionTitle title="Darstellung" />
          <div className="grid grid-cols-3 gap-2">
            {([
              { v: "system", label: "System", icon: Monitor },
              { v: "light", label: "Hell", icon: Sun },
              { v: "dark", label: "Dunkel", icon: Moon },
            ] as const).map(({ v, label, icon: Icon }) => (
              <button key={v} onClick={() => setTheme(v)} aria-pressed={theme === v} className={cx("flex flex-col items-center gap-1.5 rounded-2xl border-2 py-3 text-[13px] font-medium", theme === v ? "border-blue text-blue" : "border-transparent bg-card2 text-ink")}>
                <Icon size={20} />
                {label}
              </button>
            ))}
          </div>
        </Card>

        <Card id="benachrichtigungen">
          <SectionTitle title="Benachrichtigungen" />
          <ul className="divide-y divide-line">
            {([
              ["earnings", "Vor Quartalszahlen", "Einen Tag vorher, mit deinen KPIs"],
              ["news", "Wichtige News", "Nur zu deinen Aktien"],
              ["price", "Kursbewegungen", "Ab ±5 % an einem Tag"],
              ["weekly", "Wochenrückblick", "Sonntags per E-Mail"],
            ] as const).map(([k, label, sub]) => (
              <li key={k} className="flex items-center justify-between gap-3 py-2.5">
                <span>
                  <span className="block text-[15px] font-medium">{label}</span>
                  <span className="text-[13px] text-ink2">{sub}</span>
                </span>
                <Toggle checked={notifications[k]} onChange={(v) => setNotification(k, v)} label={label} />
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle title="Rechtliches & Daten" />
          <div className="space-y-3 text-[14px] leading-relaxed text-ink2">
            <p><b className="text-ink">Keine Anlageberatung.</b> Ratio erklärt Kennzahlen und ordnet Nachrichten ein. Die App gibt keine Kauf- oder Verkaufsempfehlungen und berücksichtigt nicht deine persönliche Situation.</p>
            <p><b className="text-ink">Demo-Daten.</b> Kurse, Finanzzahlen, Termine und Meldungen in diesem Prototyp sind illustrativ, teils erfunden und nicht aktuell. In der echten App kommen sie von lizenzierten Datenanbietern.</p>
            <p><b className="text-ink">KI.</b> Texte von „Frag Ratio“ werden später von einem Sprachmodell formuliert. Zahlen berechnet immer die Kennzahlen-Engine, nie das Modell.</p>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Daten zurücksetzen" />
          <p className="text-[14px] text-ink2">Setzt Watchlist, Positionen, Thesen, Bewertungen und Lernfortschritt auf den Demo-Stand zurück.</p>
          {confirm ? (
            <div className="mt-4 flex gap-2">
              <Button variant="danger" onClick={() => { reset(); setConfirm(false); toast("Demo-Stand wiederhergestellt"); }}>Ja, zurücksetzen</Button>
              <Button variant="secondary" onClick={() => setConfirm(false)}>Abbrechen</Button>
            </div>
          ) : (
            <Button variant="secondary" className="mt-4" onClick={() => setConfirm(true)}><RotateCcw size={16} />Zurücksetzen</Button>
          )}
        </Card>
      </div>
    </>
  );
}

function PlanCard({ name, price, sub, active, highlight, muted, action }: { name: string; price: string; sub: string; active?: boolean; highlight?: boolean; muted?: boolean; action?: React.ReactNode }) {
  return (
    <div className={cx("flex flex-col rounded-2xl border-2 p-4", active ? "border-blue" : "border-line", highlight && !active && "bg-gradient-to-br from-[#0a84ff]/[0.06] to-[#5e5ce6]/[0.08]", muted && "opacity-70")}>
      <div className="flex items-center gap-2">
        <p className="text-[17px] font-semibold">{name}</p>
        {active && <span className="rounded-full bg-blue px-2 py-0.5 text-[11px] font-semibold text-white">Aktuell</span>}
      </div>
      <p className="num mt-2 text-[24px] font-bold">{price}</p>
      <p className="text-[13px] text-ink2">{sub}</p>
      <div className="mt-3 min-h-8">{action}</div>
    </div>
  );
}
