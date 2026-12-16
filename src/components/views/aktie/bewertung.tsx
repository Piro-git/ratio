"use client";

import { useMemo, useState } from "react";
import { RotateCcw, ShieldCheck } from "lucide-react";
import { getCompany, type Company } from "@/lib/data/companies";
import * as M from "@/lib/engine/metrics";
import { fmtMoney, fmtMult, fmtNum, fmtPct } from "@/lib/format";
import { impliedGrowth, SCENARIO_LABEL, suggestedScenarios } from "@/lib/insights";
import { useStore } from "@/lib/store";
import { useHydrated } from "../../shell/providers";
import { Button, Card, cx, PlusBadge, Sheet, Slider, UpgradeHint } from "../../ui";

const tone = (u: number) => (u > 0.05 ? "pos" : u < -0.05 ? "neg" : "neutral");

export function BewertungView({ ticker }: { ticker: string }) {
  const c = getCompany(ticker)!;
  const hydrated = useHydrated();
  const disclaimerSeen = useStore((s) => s.disclaimerSeen);
  const seeDisclaimer = useStore((s) => s.seeDisclaimer);
  const mode = useStore((s) => s.mode);

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-3">
        <Lab c={c} />
        <Reverse c={c} />
        <Scenarios c={c} />
        {mode === "profi" && <DcfCheck c={c} />}
      </div>
      <Sheet open={hydrated && !disclaimerSeen} onClose={seeDisclaimer} title="Bevor du rechnest">
        <div className="flex gap-3">
          <ShieldCheck size={28} className="shrink-0 text-blue" />
          <div className="space-y-3 text-[15px] leading-relaxed">
            <p>Das Bewertungslabor zeigt, was eine Aktie <b>unter deinen Annahmen</b> wert wäre. Es ist ein Werkzeug zum Nachdenken, keine Prognose und keine Empfehlung.</p>
            <p>Kleine Änderungen an den Annahmen verändern das Ergebnis stark. Probiere deshalb immer mehrere Varianten aus.</p>
          </div>
        </div>
        <Button className="mt-6 w-full" onClick={seeDisclaimer}>Verstanden</Button>
      </Sheet>
    </>
  );
}

// ---------- EPS × KGV ----------

function Lab({ c }: { c: Company }) {
  const saved = useStore((s) => s.valuations[c.ticker]);
  const setValuation = useStore((s) => s.setValuation);
  const eps = saved?.eps ?? c.fwdEps;
  const pe = saved?.pe ?? c.peMedian5y;
  const fair = M.fairValueMultiple(eps, pe);
  const up = M.upside(fair, c.price);
  const set = (v: { eps: number; pe: number }) => setValuation(c.ticker, v);

  const epsStep = c.fwdEps > 10 ? 0.25 : 0.05;
  const epsRows = useMemo(() => [-0.15, -0.1, -0.05, 0, 0.05, 0.1].map((f) => Math.round((eps * (1 + f)) / epsStep) * epsStep), [eps, epsStep]);
  const peCols = useMemo(() => [-4, -2, 0, 2, 4].map((d) => Math.max(1, Math.round(pe) + d)), [pe]);

  return (
    <Card
      className="lg:col-span-3"
      title="Bewertungslabor"
      sub="Fairer Wert = erwarteter Gewinn je Aktie × angemessenes KGV"
      action={saved && (
        <Button variant="secondary" size="sm" onClick={() => setValuation(c.ticker, null)}>
          <RotateCcw size={13} /> Zurücksetzen
        </Button>
      )}
    >
      <div className="grid gap-8 pt-2 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-2">
          <Slider
            label="Gewinn je Aktie (EPS)"
            info="eps"
            value={eps}
            min={+(c.fwdEps * 0.5).toFixed(2)}
            max={+(c.fwdEps * 1.6).toFixed(2)}
            step={epsStep}
            onChange={(v) => set({ eps: v, pe })}
            format={(v) => fmtMoney(v)}
            hint={`Konsens nächstes GJ: ${fmtMoney(c.fwdEps)} · letzte 12 M.: ${fmtMoney(c.m.epsTtm)}`}
          />
          <Slider
            label="KGV"
            info="kgv"
            value={pe}
            min={5}
            max={Math.max(60, Math.ceil(c.peMedian5y * 1.6))}
            step={0.5}
            onChange={(v) => set({ eps, pe: v })}
            format={(v) => fmtMult(v)}
            hint={`Eigener 5-J.-Schnitt: ${fmtMult(c.peMedian5y, 0)} · aktuell: ${fmtMult(c.m.fwdPe)} (forward)`}
          />
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-[14px] bg-card2 px-4 py-3">
              <p className="text-[12px] font-medium text-ink2">Fairer Wert</p>
              <p className="num mt-0.5 text-[26px] font-semibold leading-tight tracking-[-0.02em]">{fmtMoney(fair)}</p>
            </div>
            <div className={cx("rounded-[14px] px-4 py-3", tone(up) === "pos" ? "bg-green/10" : tone(up) === "neg" ? "bg-red/10" : "bg-card2")}>
              <p className="text-[12px] font-medium text-ink2">vs. Kurs {fmtMoney(c.price)}</p>
              <p className={cx("num mt-0.5 text-[26px] font-semibold leading-tight tracking-[-0.02em]", tone(up) === "pos" ? "text-green" : tone(up) === "neg" ? "text-red" : "")}>{fmtPct(up, 1, true)}</p>
            </div>
          </div>
          <p className="text-[14px] leading-relaxed text-ink2">
            {up > 0.05
              ? `Unter diesen Annahmen läge der faire Wert ${fmtPct(up, 0)} über dem Kurs. Prüfe, ob EPS und KGV realistisch sind.`
              : up < -0.05
                ? `Unter diesen Annahmen ist die Aktie ${fmtPct(-up, 0)} teurer als ihr fairer Wert. Der Markt erwartet offenbar mehr.`
                : "Unter diesen Annahmen ist die Aktie ungefähr fair bewertet."}
          </p>
        </div>

        <div className="lg:col-span-3">
          <p className="mb-2 text-[13px] font-medium">Fairer Wert für verschiedene Annahmen</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] border-separate border-spacing-1 text-center text-[13px]">
              <thead>
                <tr>
                  <th className="text-[11px] font-medium text-ink2">EPS ↓ · KGV →</th>
                  {peCols.map((p) => (
                    <th key={p} className="num py-1 text-[12px] font-semibold text-ink2">{fmtMult(p, 0)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {epsRows.map((e) => (
                  <tr key={e}>
                    <th className="num pr-1 text-right text-[12px] font-semibold text-ink2">{fmtMoney(e)}</th>
                    {peCols.map((p) => {
                      const v = e * p;
                      const u = v / c.price - 1;
                      const t = tone(u);
                      const active = Math.abs(e - eps) < 1e-9 && Math.abs(p - pe) < 1e-9;
                      return (
                        <td key={p}>
                          <button
                            onClick={() => set({ eps: e, pe: p })}
                            className={cx(
                              "num w-full rounded-[10px] px-1 py-2 transition-[transform,background-color] duration-150 hover:scale-[1.03]",
                              t === "pos" && "bg-green-fill/20 text-green",
                              t === "neg" && "bg-red-fill/15 text-red",
                              t === "neutral" && "bg-card2 text-ink",
                              active && "ring-2 ring-blue",
                            )}
                            aria-label={`EPS ${fmtMoney(e)}, KGV ${p}: ${fmtMoney(v, 0)}`}
                          >
                            <span className="block font-semibold">{fmtMoney(v, 0)}</span>
                            <span className="block text-[11px] opacity-80">{fmtPct(u, 0, true)}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 flex flex-wrap gap-3 text-[12px] text-ink2">
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-green-fill/40" /> über +5 %</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-card3" /> ±5 %</span>
            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-red-fill/40" /> unter −5 %</span>
            <span>· Tippe auf eine Zelle, um sie zu übernehmen</span>
          </p>
        </div>
      </div>
    </Card>
  );
}

// ---------- Reverse valuation ----------

function Reverse({ c }: { c: Company }) {
  const [terminalPe, setTerminalPe] = useState(Math.round(c.peMedian5y * 0.8));
  const [required, setRequired] = useState(0.09);
  const g = impliedGrowth(c.price, c.m.epsTtm, terminalPe, 5, required);
  const vsConsensus = g != null ? g - c.epsGrowth : null;
  return (
    <Card title="Was ist eingepreist?" info="reverse" sub="Welches Gewinnwachstum braucht es, damit der heutige Kurs fair ist?" bodyClassName="space-y-3">
      <Slider label="KGV in 5 Jahren" value={terminalPe} min={8} max={60} step={1} onChange={setTerminalPe} format={(v) => fmtMult(v, 0)} />
      <Slider label="Deine Renditeerwartung p. a." value={required} min={0.05} max={0.15} step={0.005} onChange={setRequired} format={(v) => fmtPct(v, 1)} />
      <div className="rounded-[14px] bg-card2 px-4 py-3">
        <p className="text-[12px] font-medium text-ink2">Nötiges EPS-Wachstum p. a.</p>
        <p className="num mt-0.5 text-[26px] font-semibold tracking-[-0.02em]">{fmtPct(g)}</p>
      </div>
      <p className="text-[14px] leading-relaxed text-ink2">
        {g == null
          ? "Nicht berechenbar, weil der Gewinn je Aktie nicht positiv ist."
          : `Analysten erwarten ${fmtPct(c.epsGrowth, 0)} pro Jahr. ${vsConsensus! > 0.03 ? "Der Kurs verlangt also mehr, als erwartet wird." : vsConsensus! < -0.03 ? "Der Kurs verlangt weniger, als erwartet wird." : "Das passt ungefähr zusammen."}`}
      </p>
    </Card>
  );
}

// ---------- Scenario planner ----------

function Scenarios({ c }: { c: Company }) {
  const plan = useStore((s) => s.plan);
  const saved = useStore((s) => s.scenarios[c.ticker]);
  const setScenarios = useStore((s) => s.setScenarios);
  const scenarios = saved ?? suggestedScenarios(c);
  const target = M.weightedTarget(scenarios);
  const up = M.upside(target, c.price);
  const lo = Math.min(c.price, ...scenarios.map((s) => s.low)) * 0.9;
  const hi = Math.max(c.price, ...scenarios.map((s) => s.high)) * 1.05;
  const pos = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const colors: Record<M.Scenario["id"], string> = { bull: "var(--green-fill)", base: "var(--ink2)", bear: "var(--red-fill)" };

  const update = (id: M.Scenario["id"], patch: Partial<M.Scenario>) => {
    let next = scenarios.map((s) => (s.id === id ? { ...s, ...patch } : s));
    if (patch.probability != null && id !== "base") {
      const other = next.find((s) => s.id !== id && s.id !== "base")!;
      const maxP = 1 - other.probability;
      next = next.map((s) => (s.id === id ? { ...s, probability: Math.min(s.probability, maxP) } : s));
      const used = next.filter((s) => s.id !== "base").reduce((a, s) => a + s.probability, 0);
      next = next.map((s) => (s.id === "base" ? { ...s, probability: Math.max(0, +(1 - used).toFixed(2)) } : s));
    }
    if (patch.low != null || patch.high != null) {
      next = next.map((s) => (s.low > s.high ? { ...s, high: s.low } : s));
    }
    setScenarios(c.ticker, next);
  };

  const step = c.price > 200 ? 5 : 1;
  return (
    <Card
      className="lg:col-span-2"
      title="Szenario-Planer"
      info="weightedTarget"
      sub="Drei Szenarien mit Kursspanne und Wahrscheinlichkeit für die nächsten 12 Monate"
      action={
        <>
          {plan === "free" && <PlusBadge />}
          {saved && <Button variant="secondary" size="sm" onClick={() => setScenarios(c.ticker, null)}><RotateCcw size={13} /> Zurücksetzen</Button>}
        </>
      }
    >
      {plan === "free" && <div className="mb-4"><UpgradeHint text="Szenarien speichern ist Teil von Plus. Im Prototyp kannst du es ausprobieren." compact /></div>}

      <div className="mb-5 mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="num text-[30px] font-semibold leading-none tracking-[-0.03em]">{fmtMoney(target)}</p>
        <p className={cx("num text-[15px] font-medium", up >= 0 ? "text-green" : "text-red")}>{fmtPct(up, 1, true)}</p>
        <p className="w-full text-[12.5px] text-ink2">Gewichtetes Kursziel · Kurs heute {fmtMoney(c.price)}</p>
      </div>

      <div className="mb-5 rounded-[14px] bg-card2 px-4 pb-8 pt-9" role="img" aria-label={`Szenarien: ${scenarios.map((s) => `${SCENARIO_LABEL[s.id]} ${fmtMoney(s.low, 0)} bis ${fmtMoney(s.high, 0)}, ${fmtPct(s.probability, 0)}`).join("; ")}. Kurs ${fmtMoney(c.price, 0)}, Ziel ${fmtMoney(target, 0)}.`}>
        <div className="relative">
          {scenarios.map((s) => (
            <div key={s.id} className="flex h-8 items-center gap-3">
              <span className="w-[84px] shrink-0 text-[12.5px] font-medium">
                {SCENARIO_LABEL[s.id]} <span className="num font-normal text-ink2">{fmtPct(s.probability, 0)}</span>
              </span>
              <div className="relative h-full flex-1">
                <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line" />
                <div className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full" style={{ left: `${pos(s.low)}%`, width: `${Math.max(1.5, pos(s.high) - pos(s.low))}%`, background: colors[s.id], opacity: 0.5 + s.probability }} />
              </div>
            </div>
          ))}
          <div className="pointer-events-none absolute inset-y-0 left-[96px] right-0">
            <div className="absolute -bottom-1.5 -top-1.5 w-0 border-l-2 border-ink" style={{ left: `${pos(c.price)}%` }}>
              <span className="num absolute -top-7 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2 py-[3px] text-[11px] font-semibold text-bg">Kurs {fmtMoney(c.price, 0)}</span>
            </div>
            <div className="absolute -bottom-1.5 -top-1.5 w-0 border-l-2 border-dashed border-blue" style={{ left: `${pos(target)}%` }}>
              <span className="num absolute -bottom-6 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-blue">Ziel {fmtMoney(target, 0)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {scenarios.map((s) => (
          <div key={s.id} className="space-y-2.5 rounded-[14px] border border-line p-4">
            <p className="flex items-center gap-2 text-[14px] font-semibold">
              <span className="h-2 w-2 rounded-full" style={{ background: colors[s.id] }} />
              {SCENARIO_LABEL[s.id]}
              <span className="num ml-auto text-[12.5px] font-medium text-ink2">{fmtNum(s.low, 0)}–{fmtMoney(s.high, 0)}</span>
            </p>
            <Slider label="Untergrenze" value={s.low} min={Math.round(c.price * 0.3)} max={Math.round(c.price * 2.2)} step={step} onChange={(v) => update(s.id, { low: v })} format={(v) => fmtMoney(v, 0)} fill={colors[s.id]} />
            <Slider label="Obergrenze" value={s.high} min={Math.round(c.price * 0.3)} max={Math.round(c.price * 2.2)} step={step} onChange={(v) => update(s.id, { high: v })} format={(v) => fmtMoney(v, 0)} fill={colors[s.id]} />
            {s.id === "base" ? (
              <p className="pt-1 text-[13px] text-ink2">Wahrscheinlichkeit <span className="num font-semibold text-ink">{fmtPct(s.probability, 0)}</span> (Rest auf 100 %)</p>
            ) : (
              <Slider label="Wahrscheinlichkeit" value={s.probability} min={0} max={0.6} step={0.05} onChange={(v) => update(s.id, { probability: v })} format={(v) => fmtPct(v, 0)} fill={colors[s.id]} />
            )}
          </div>
        ))}
      </div>
      {c.ticker === "GOOGL" && !saved && <p className="mt-3 text-[12px] text-ink2">Startwerte aus deiner eigenen Alphabet-Analyse (Bull 25 %, Base 55 %, Bear 20 %).</p>}
    </Card>
  );
}

// ---------- DCF check (Profi) ----------

function DcfCheck({ c }: { c: Company }) {
  const [growth, setGrowth] = useState(Math.min(0.25, Math.max(0.03, c.m.revenueGrowth)));
  const [discount, setDiscount] = useState(+c.m.wacc.toFixed(3));
  const [tg, setTg] = useState(0.025);
  const fcf0 = Math.max(c.ttm.fcf, c.ttm.netIncome * 0.6);
  const r = M.dcf({ fcf0, growth, years: 10, discount, terminalGrowth: tg, netDebt: c.m.netDebt, shares: c.shares });
  const up = r.perShare == null ? null : M.upside(r.perShare, c.price);
  return (
    <Card className="lg:col-span-3" title="DCF-Check" info="fcf" sub="Abgezinste freie Cashflows der nächsten zehn Jahre plus Endwert">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-3 md:col-span-2">
          <p className="text-[13px] text-ink2">
            Start-Cashflow {fmtMoney(fcf0, 1, "Mrd. $")}{c.ttm.fcf < fcf0 && " (normalisiert, weil der FCF durch Investitionen gedrückt ist)"} · Nettoverschuldung {fmtMoney(c.m.netDebt, 0, "Mrd. $")}
          </p>
          <Slider label="FCF-Wachstum Jahre 1–10" value={growth} min={0} max={0.35} step={0.005} onChange={setGrowth} format={(v) => fmtPct(v, 1)} />
          <Slider label="Diskontsatz" value={discount} min={0.06} max={0.15} step={0.0025} onChange={setDiscount} format={(v) => fmtPct(v, 2)} info="wacc" hint={`Berechneter WACC: ${fmtPct(c.m.wacc, 2)}`} />
          <Slider label="Ewiges Wachstum" value={tg} min={0} max={0.04} step={0.0025} onChange={setTg} format={(v) => fmtPct(v, 2)} />
        </div>
        <div className="space-y-3">
          <div className="rounded-[14px] bg-card2 px-4 py-3">
            <p className="text-[12px] font-medium text-ink2">Wert je Aktie</p>
            <p className="num mt-0.5 text-[26px] font-semibold tracking-[-0.02em]">{fmtMoney(r.perShare)}</p>
            <p className={cx("num text-[15px] font-semibold", (up ?? 0) >= 0 ? "text-green" : "text-red")}>{fmtPct(up, 1, true)}</p>
          </div>
          <p className="text-[13px] text-ink2">Davon Endwert: {fmtPct(r.enterpriseValue > 0 ? r.pvTerminal / r.enterpriseValue : 0, 0)}</p>
          {discount <= tg && <p className="text-[13px] text-red">Der Diskontsatz muss über dem ewigen Wachstum liegen.</p>}
        </div>
      </div>
    </Card>
  );
}

