"use client";

// One small interactive simulator per lesson. All math comes from the engine.

import { useState, type ReactNode } from "react";
import * as M from "@/lib/engine/metrics";
import type { SimulatorId } from "@/lib/data/lessons";
import { fmtMoney, fmtMult, fmtNum, fmtPct, fmtPp } from "@/lib/format";
import { Columns } from "./charts";
import { cx, Slider } from "./ui";

function Result({ label, value, tone, big }: { label: string; value: ReactNode; tone?: "green" | "red" | "neutral"; big?: boolean }) {
  return (
    <div className="rounded-[14px] bg-card2 px-4 py-3">
      <p className="text-[12px] font-medium text-ink2">{label}</p>
      <p className={cx("num font-semibold", big ? "text-[26px]" : "text-[19px]", tone === "green" && "text-green", tone === "red" && "text-red")}>{value}</p>
    </div>
  );
}

function Frame({ inputs, results, chart, note }: { inputs: ReactNode; results: ReactNode; chart?: ReactNode; note?: ReactNode }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-1">{inputs}</div>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">{results}</div>
        {chart}
        {note && <p className="text-[14px] leading-relaxed text-ink2">{note}</p>}
      </div>
    </div>
  );
}

function Buyback() {
  const [profit, setProfit] = useState(1000);
  const [shares, setShares] = useState(100);
  const [buyback, setBuyback] = useState(0.35);
  const before = M.eps(profit, shares)!;
  const after = M.eps(profit, shares * (1 - buyback))!;
  return (
    <Frame
      inputs={
        <>
          <Slider label="Nettogewinn (Mio. €)" value={profit} min={200} max={3000} step={50} onChange={setProfit} format={(v) => fmtNum(v)} />
          <Slider label="Aktien vorher (Mio.)" value={shares} min={20} max={300} step={5} onChange={setShares} format={(v) => fmtNum(v)} />
          <Slider label="Zurückgekauft" value={buyback} min={0} max={0.6} step={0.01} onChange={setBuyback} format={(v) => fmtPct(v, 0)} info="eps" />
        </>
      }
      results={
        <>
          <Result label="EPS vorher" value={fmtMoney(before, 2, "€")} />
          <Result label="EPS nachher" value={fmtMoney(after, 2, "€")} tone="green" />
        </>
      }
      chart={<Columns data={[{ label: "Vorher", value: before }, { label: "Nachher", value: after }]} format={(v) => fmtMoney(v, 2, "€")} height={110} highlightLast />}
      note={<>Der Gewinn bleibt gleich, der EPS steigt um <b>{fmtPct(after / before - 1, 1)}</b>, nur weil weniger Aktien existieren.</>}
    />
  );
}

function Margins() {
  const [revenue, setRevenue] = useState(100);
  const [ebitM, setEbitM] = useState(0.2);
  const [da, setDa] = useState(0.1);
  const ebit = revenue * ebitM;
  const ebitda = M.ebitda(ebit, revenue * da);
  return (
    <Frame
      inputs={
        <>
          <Slider label="Umsatz" value={revenue} min={50} max={500} step={10} onChange={setRevenue} format={(v) => fmtNum(v)} />
          <Slider label="EBIT-Marge" value={ebitM} min={-0.1} max={0.5} step={0.01} onChange={setEbitM} format={(v) => fmtPct(v, 0)} info="ebitMargin" />
          <Slider label="Abschreibungen (% vom Umsatz)" value={da} min={0} max={0.3} step={0.01} onChange={setDa} format={(v) => fmtPct(v, 0)} info="ebitda" />
        </>
      }
      results={
        <>
          <Result label="EBITDA" value={`${fmtNum(ebitda, 1)} (${fmtPct(M.margin(ebitda, revenue), 0)})`} />
          <Result label="EBIT" value={`${fmtNum(ebit, 1)} (${fmtPct(ebitM, 0)})`} tone={ebit >= 0 ? "neutral" : "red"} />
        </>
      }
      chart={<Columns data={[{ label: "Umsatz", value: revenue }, { label: "EBITDA", value: ebitda }, { label: "EBIT", value: ebit }]} format={(v) => fmtNum(v, 1)} height={120} />}
      note={da > 0.15 ? "Hohe Abschreibungen: Hier sieht das EBITDA deutlich besser aus als die tatsächliche Ertragskraft." : "Der Abstand zwischen EBITDA und EBIT sind die Abschreibungen."}
    />
  );
}

function Peg() {
  const [price, setPrice] = useState(300);
  const [eps, setEps] = useState(10);
  const [growth, setGrowth] = useState(0.2);
  const pe = M.pe(price, eps);
  const peg = M.peg(pe, growth);
  return (
    <Frame
      inputs={
        <>
          <Slider label="Kurs" value={price} min={20} max={800} step={5} onChange={setPrice} format={(v) => fmtMoney(v, 0)} />
          <Slider label="Gewinn je Aktie" value={eps} min={0.5} max={40} step={0.5} onChange={setEps} format={(v) => fmtMoney(v, 1)} info="eps" />
          <Slider label="Erwartetes Gewinnwachstum" value={growth} min={-0.05} max={0.6} step={0.01} onChange={setGrowth} format={(v) => fmtPct(v, 0)} info="peg" />
        </>
      }
      results={
        <>
          <Result label="KGV" value={fmtMult(pe)} />
          <Result label="PEG" value={fmtMult(peg, 2)} tone={peg == null ? "neutral" : peg < 1 ? "green" : peg > 2 ? "red" : "neutral"} big />
        </>
      }
      note={peg == null ? "Bei Wachstum ≤ 0 ist das PEG nicht sinnvoll berechenbar." : peg < 1 ? "PEG unter 1: Im Verhältnis zum Wachstum wirkt die Aktie günstig." : peg > 2 ? "PEG über 2: Der Markt setzt viel Wachstum voraus." : "PEG um 1 bis 2: im üblichen Rahmen."}
    />
  );
}

function Ev() {
  const [cap, setCap] = useState(100);
  const [debt, setDebt] = useState(30);
  const [cash, setCash] = useState(10);
  const [ebitda, setEbitda] = useState(20);
  const ev = M.enterpriseValue(cap, debt, cash);
  return (
    <Frame
      inputs={
        <>
          <Slider label="Marktkapitalisierung" value={cap} min={10} max={300} step={5} onChange={setCap} format={(v) => fmtNum(v)} info="marketCap" />
          <Slider label="Schulden" value={debt} min={0} max={150} step={5} onChange={setDebt} format={(v) => fmtNum(v)} />
          <Slider label="Cash" value={cash} min={0} max={150} step={5} onChange={setCash} format={(v) => fmtNum(v)} />
          <Slider label="EBITDA" value={ebitda} min={2} max={60} step={1} onChange={setEbitda} format={(v) => fmtNum(v)} info="ebitda" />
        </>
      }
      results={
        <>
          <Result label="Enterprise Value" value={fmtNum(ev)} big />
          <Result label="EV/EBITDA" value={fmtMult(M.evToEbitda(ev, ebitda))} />
        </>
      }
      chart={<Columns data={[{ label: "Börsenwert", value: cap }, { label: "+ Schulden", value: debt }, { label: "− Cash", value: -cash }, { label: "= EV", value: ev }]} format={(v) => fmtNum(v)} height={130} />}
    />
  );
}

function Fcf() {
  const [ocf, setOcf] = useState(150);
  const [capex, setCapex] = useState(90);
  const [cap, setCap] = useState(2000);
  const fcf = M.freeCashflow(ocf, capex);
  const y = M.fcfYield(fcf, cap);
  return (
    <Frame
      inputs={
        <>
          <Slider label="Operativer Cashflow" value={ocf} min={20} max={400} step={5} onChange={setOcf} format={(v) => fmtNum(v)} />
          <Slider label="Investitionen (Capex)" value={capex} min={0} max={400} step={5} onChange={setCapex} format={(v) => fmtNum(v)} />
          <Slider label="Börsenwert" value={cap} min={200} max={5000} step={100} onChange={setCap} format={(v) => fmtNum(v)} info="marketCap" />
        </>
      }
      results={
        <>
          <Result label="Free Cashflow" value={fmtNum(fcf)} tone={fcf >= 0 ? "green" : "red"} big />
          <Result label="FCF-Rendite" value={fmtPct(y)} />
        </>
      }
      note={fcf < 0 ? "Negativer Free Cashflow: Das Unternehmen investiert mehr, als es operativ einnimmt. Das muss sich später lohnen." : `Pro 100 € Börsenwert erwirtschaftet das Unternehmen ${fmtNum((y ?? 0) * 100, 1)} € freies Geld.`}
    />
  );
}

function Roic() {
  const [nopat, setNopat] = useState(20);
  const [ic, setIc] = useState(100);
  const [eqW, setEqW] = useState(0.7);
  const [ke, setKe] = useState(0.1);
  const r = M.roic(nopat, ic) ?? 0;
  const w = M.wacc({ equityWeight: eqW, costOfEquity: ke, costOfDebt: 0.05, taxRate: 0.25 });
  const spread = r - w;
  return (
    <Frame
      inputs={
        <>
          <Slider label="NOPAT" value={nopat} min={1} max={60} step={1} onChange={setNopat} format={(v) => fmtNum(v)} info="roic" />
          <Slider label="Investiertes Kapital" value={ic} min={20} max={600} step={10} onChange={setIc} format={(v) => fmtNum(v)} />
          <Slider label="Eigenkapital-Anteil" value={eqW} min={0.3} max={1} step={0.05} onChange={setEqW} format={(v) => fmtPct(v, 0)} info="wacc" />
          <Slider label="Eigenkapitalkosten" value={ke} min={0.06} max={0.15} step={0.005} onChange={setKe} format={(v) => fmtPct(v, 1)} hint="Fremdkapital 5 %, Steuern 25 %" />
        </>
      }
      results={
        <>
          <Result label="ROIC" value={fmtPct(r)} />
          <Result label="WACC" value={fmtPct(w)} />
          <div className="col-span-2">
            <Result label="ROIC − WACC" value={fmtPp(spread)} tone={spread > 0 ? "green" : "red"} big />
          </div>
        </>
      }
      note={spread > 0 ? "Wert entsteht: Jeder investierte Euro verdient mehr, als er kostet. Wachstum lohnt sich." : "Wert wird vernichtet: Das Kapital kostet mehr, als es einbringt. Wachstum macht es schlimmer."}
    />
  );
}

function TimeValue() {
  const [amount, setAmount] = useState(100);
  const [rate, setRate] = useState(0.1);
  const [years, setYears] = useState(10);
  const pv = M.presentValue(amount, rate, years);
  const data = Array.from({ length: Math.min(years, 15) + 1 }, (_, i) => {
    const y = Math.round((i / Math.min(years, 15)) * years);
    return { label: `${y}`, value: M.presentValue(amount, rate, y) };
  });
  return (
    <Frame
      inputs={
        <>
          <Slider label="Zahlung in der Zukunft (€)" value={amount} min={10} max={1000} step={10} onChange={setAmount} format={(v) => fmtNum(v)} />
          <Slider label="Zins" value={rate} min={0} max={0.2} step={0.005} onChange={setRate} format={(v) => fmtPct(v, 1)} />
          <Slider label="Jahre" value={years} min={1} max={30} step={1} onChange={setYears} format={(v) => `${v} J.`} />
        </>
      }
      results={
        <>
          <Result label="Heute wert" value={fmtMoney(pv, 2, "€")} big />
          <Result label="Abschlag" value={fmtPct(1 - pv / amount, 0)} tone="red" />
        </>
      }
      chart={<Columns data={data} format={(v) => fmtMoney(v, 0, "€")} height={110} color="var(--s1)" />}
      note="Balken: heutiger Wert, wenn die Zahlung nach x Jahren kommt."
    />
  );
}

function Dcf() {
  const [fcf0, setFcf0] = useState(70);
  const [growth, setGrowth] = useState(0.12);
  const [discount, setDiscount] = useState(0.09);
  const [tg, setTg] = useState(0.025);
  const r = M.dcf({ fcf0, growth, years: 10, discount, terminalGrowth: tg, netDebt: -65, shares: 12.1 });
  const share = r.enterpriseValue > 0 ? r.pvTerminal / r.enterpriseValue : 0;
  return (
    <Frame
      inputs={
        <>
          <Slider label="Free Cashflow heute (Mrd. $)" value={fcf0} min={10} max={200} step={5} onChange={setFcf0} format={(v) => fmtNum(v)} info="fcf" />
          <Slider label="Wachstum Jahre 1–10" value={growth} min={0} max={0.3} step={0.005} onChange={setGrowth} format={(v) => fmtPct(v, 1)} />
          <Slider label="Diskontsatz (WACC)" value={discount} min={0.06} max={0.14} step={0.0025} onChange={setDiscount} format={(v) => fmtPct(v, 2)} info="wacc" />
          <Slider label="Ewiges Wachstum" value={tg} min={0} max={0.04} step={0.0025} onChange={setTg} format={(v) => fmtPct(v, 2)} />
        </>
      }
      results={
        <>
          <Result label="Wert je Aktie" value={fmtMoney(r.perShare, 0)} big />
          <Result label="Anteil Endwert" value={fmtPct(share, 0)} />
        </>
      }
      chart={<Columns data={r.flows.map((f) => ({ label: `J${f.year}`, value: f.fcf }))} format={(v) => `${fmtNum(v, 0)} Mrd.`} height={110} color="var(--s3)" />}
      note={`Beispiel mit 12,1 Mrd. Aktien und 65 Mrd. $ Netto-Cash. ${share > 0.6 ? "Über die Hälfte des Werts steckt im Endwert, also in Jahren nach 2036." : ""}`}
    />
  );
}

function Compounding() {
  const [rate, setRate] = useState(0.7);
  const [roc, setRoc] = useState(0.26);
  const g = M.reinvestmentGrowth(rate, roc);
  const data = Array.from({ length: 6 }, (_, i) => ({ label: `J${i}`, value: M.compound(100, g, i) }));
  return (
    <Frame
      inputs={
        <>
          <Slider label="Reinvestitionsquote" value={rate} min={0} max={1} step={0.05} onChange={setRate} format={(v) => fmtPct(v, 0)} />
          <Slider label="Rendite auf Reinvestitionen" value={roc} min={0} max={0.5} step={0.01} onChange={setRoc} format={(v) => fmtPct(v, 0)} info="roic" />
        </>
      }
      results={
        <>
          <Result label="Wachstum p. a." value={fmtPct(g, 1)} big />
          <Result label="Nach 5 Jahren" value={`${fmtNum(M.compound(100, g, 5), 1)} Mrd. $`} tone="green" />
        </>
      }
      chart={<Columns data={data} format={(v) => fmtNum(v, 1)} height={120} highlightLast color="var(--s1)" />}
      note="Start: 100 Mrd. $ Gewinn. Jedes Jahr wird der Anteil reinvestiert und verzinst sich mit der Kapitalrendite."
    />
  );
}

export function Simulator({ id }: { id: SimulatorId }) {
  switch (id) {
    case "buyback": return <Buyback />;
    case "margins": return <Margins />;
    case "peg": return <Peg />;
    case "ev": return <Ev />;
    case "fcf": return <Fcf />;
    case "roic": return <Roic />;
    case "timevalue": return <TimeValue />;
    case "dcf": return <Dcf />;
    case "compounding": return <Compounding />;
  }
}
