"use client";

// Hand-rolled SVG/HTML charts: crisp in light and dark, no chart library.

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { Scenario } from "@/lib/engine/metrics";
import { fmtMoney, fmtNum } from "@/lib/format";
import { cx } from "./ui";

// ---------- Sparkline ----------

export function Sparkline({ data, width = 96, height = 32, color, className }: { data: number[]; width?: number; height?: number; color?: string; className?: string }) {
  const { d, up } = useMemo(() => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const pts = data.map((v, i) => `${((i / (data.length - 1)) * width).toFixed(1)},${(height - 2 - ((v - min) / span) * (height - 4)).toFixed(1)}`);
    return { d: `M${pts.join("L")}`, up: data.at(-1)! >= data[0] };
  }, [data, width, height]);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <path d={d} fill="none" stroke={color ?? (up ? "var(--green-fill)" : "var(--red-fill)")} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// ---------- Interactive line chart ----------

export interface Series {
  name: string;
  color: string;
  values: number[];
}

export function LineChart({
  labels, series, height = 240, format, area = true, baseline, labelFormat, legend = "always",
}: {
  labels: string[];
  series: Series[];
  height?: number;
  format: (v: number) => string;
  area?: boolean;
  baseline?: number;
  labelFormat?: (l: string) => string;
  legend?: "always" | "hover";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const gid = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);
  const W = 1000;
  const H = height;
  const pad = { t: 10, b: 26 };
  const n = labels.length;

  const { min, max, ticks } = useMemo(() => {
    const all = series.flatMap((s) => s.values);
    if (baseline != null) all.push(baseline);
    let lo = Math.min(...all);
    let hi = Math.max(...all);
    const span = hi - lo || 1;
    lo -= span * 0.08;
    hi += span * 0.08;
    const step = niceStep((hi - lo) / 4);
    const t: number[] = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) t.push(v);
    return { min: lo, max: hi, ticks: t };
  }, [series, baseline]);

  const x = (i: number) => (i / Math.max(1, n - 1)) * W;
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b);

  const onMove = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const i = Math.round(((clientX - r.left) / r.width) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  const idx = hover ?? n - 1;
  const xLabels = [0, Math.floor(n / 3), Math.floor((2 * n) / 3), n - 1];

  const legendBody = (
    <>
      {series.map((s) => (
        <div key={s.name}>
          <div className="flex items-center gap-1.5 text-[12px] text-ink2">
            {series.length > 1 && <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />}
            {s.name}
          </div>
          <div className="num text-[15px] font-semibold">{format(s.values[idx])}</div>
        </div>
      ))}
      <div className="ml-auto self-end text-[12px] text-ink2">{labelFormat ? labelFormat(labels[idx]) : labels[idx]}</div>
    </>
  );

  return (
    <div className="relative select-none">
      {legend === "always" ? (
        <div className="mb-3 flex min-h-[40px] flex-wrap items-end gap-x-6 gap-y-1">{legendBody}</div>
      ) : (
        hover != null && (
          <div className="glass pointer-events-none absolute left-0 right-14 top-0 z-10 flex flex-wrap items-end gap-x-6 rounded-[12px] px-3 py-1.5">{legendBody}</div>
        )
      )}
      <div className="relative" style={{ height: H }}>
        <div
          ref={ref}
          className="absolute inset-y-0 left-0 right-14 touch-none"
          onPointerMove={(e) => onMove(e.clientX)}
          onPointerDown={(e) => onMove(e.clientX)}
          onPointerLeave={() => setHover(null)}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            role="img"
            aria-label={`Verlauf ${series.map((s) => s.name).join(", ")}: zuletzt ${series.map((s) => format(s.values[n - 1])).join(", ")}`}
          >
            <defs>
              {series.map((s, si) => (
                <linearGradient key={s.name} id={`${gid}-${si}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.16} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            {ticks.map((t) => (
              <line key={t} x1={0} x2={W} y1={y(t)} y2={y(t)} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            ))}
            {baseline != null && (
              <line x1={0} x2={W} y1={y(baseline)} y2={y(baseline)} stroke="var(--ink3)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            )}
            {series.map((s, si) => {
              const d = s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join("");
              return (
                <g key={s.name}>
                  {area && si === 0 && series.length === 1 && <path d={`${d}L${W},${H - pad.b}L0,${H - pad.b}Z`} fill={`url(#${gid}-${si})`} />}
                  <path d={d} fill="none" stroke={s.color} strokeWidth={1.75} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
                </g>
              );
            })}
            {hover != null && <line x1={x(idx)} x2={x(idx)} y1={pad.t} y2={H - pad.b} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />}
          </svg>
          {hover != null &&
            series.map((s) => (
              <span
                key={s.name}
                className="pointer-events-none absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card"
                style={{ left: `${(x(idx) / W) * 100}%`, top: y(s.values[idx]), background: s.color }}
              />
            ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between text-[11px] text-ink2">
            {xLabels.map((i, k) => (
              <span key={k}>{labelFormat ? labelFormat(labels[i]) : labels[i]}</span>
            ))}
          </div>
        </div>
        {ticks.map((t) => (
          <span key={t} className="num pointer-events-none absolute right-0 w-[52px] -translate-y-1/2 text-right text-[11px] text-ink2" style={{ top: y(t) }}>
            {format(t)}
          </span>
        ))}
      </div>
    </div>
  );
}

function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
}

// ---------- Column chart (HTML) ----------

export function Columns({
  data, format, color = "var(--s1)", height = 160, highlightLast,
}: {
  data: { label: string; value: number; sub?: string }[];
  format: (v: number) => string;
  color?: string;
  height?: number;
  highlightLast?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => Math.abs(d.value)), 1e-9);
  const hasNeg = data.some((d) => d.value < 0);
  const posH = hasNeg ? height * 0.7 : height;
  return (
    <div role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(", ")}>
      <div className="flex items-end gap-[6px]" style={{ height }} onPointerLeave={() => setHover(null)}>
        {data.map((d, i) => {
          const h = (Math.abs(d.value) / max) * (hasNeg ? height * 0.68 : height - 18);
          const active = hover === i || (hover == null && highlightLast && i === data.length - 1);
          const opacity = active ? 1 : hover == null ? 0.72 : 0.32;
          return (
            <div key={d.label} className="relative flex h-full flex-1 flex-col" onPointerEnter={() => setHover(i)}>
              <div className="relative" style={{ height: posH }}>
                {d.value >= 0 && (
                  <div className="absolute inset-x-0 bottom-0 rounded-t-[4px] transition-opacity duration-150" style={{ height: h, background: color, opacity }} />
                )}
                {active && (
                  <span className="num absolute inset-x-[-20px] text-center text-[11px] font-semibold" style={{ bottom: d.value >= 0 ? h + 3 : 3 }}>
                    {format(d.value)}
                  </span>
                )}
              </div>
              {hasNeg && (
                <div className="relative border-t border-line-strong" style={{ height: height - posH }}>
                  {d.value < 0 && <div className="absolute inset-x-0 top-0 rounded-b-[4px]" style={{ height: h, background: "var(--red-fill)", opacity }} />}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-[6px] border-t border-line pt-1.5">
        {data.map((d, i) => (
          <span key={d.label} className={cx("flex-1 truncate text-center text-[11px]", hover === i ? "font-semibold text-ink" : "text-ink2")}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------- Donut ----------

export function Donut({ parts, size = 150, thickness = 14, center }: { parts: { label: string; value: number; color: string }[]; size?: number; thickness?: number; center?: ReactNode }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const offsets = parts.reduce<number[]>((o, p, i) => [...o, (o[i - 1] ?? 0) + (i ? (parts[i - 1].value / total) * c : 0)], []);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--card2)" strokeWidth={thickness} />
        {parts.map((p, i) => {
          const len = (p.value / total) * c;
          return (
            <circle
              key={p.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={p.color}
              strokeWidth={thickness}
              strokeDasharray={`${Math.max(0, len - 2.5)} ${c}`}
              strokeDashoffset={-offsets[i]}
            />
          );
        })}
      </svg>
      {center && <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>}
    </div>
  );
}

// ---------- Horizontal share bar ----------

export function ShareBar({ value, color = "var(--s1)", className }: { value: number; color?: string; className?: string }) {
  return (
    <div className={cx("h-1.5 overflow-hidden rounded-full bg-card2", className)}>
      <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }} />
    </div>
  );
}

export const SERIES_COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)"];

// ---------- Bewertungsband (signature element) ----------
// One scale from the bear-case low to the bull-case high. The core (base) range is the dark segment,
// the fair value (EPS × KGV) is the blue tick, today's price is the dot. It shows where the market
// stands relative to your own assumptions, without calling a stock cheap or expensive.

export function FairRange({
  price, fair, scenarios, size = "lg", className,
}: {
  price: number;
  fair: number;
  scenarios: Scenario[];
  size?: "sm" | "lg";
  className?: string;
}) {
  const bear = scenarios.find((s) => s.id === "bear")!;
  const base = scenarios.find((s) => s.id === "base")!;
  const bull = scenarios.find((s) => s.id === "bull")!;
  const lo = Math.min(price, fair, bear.low) * 0.94;
  const hi = Math.max(price, fair, bull.high) * 1.04;
  const pos = (v: number) => Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100));
  const label = `Kurs ${fmtMoney(price)}, fairer Wert ${fmtMoney(fair, 0)}, Szenario-Spanne ${fmtMoney(bear.low, 0)} bis ${fmtMoney(bull.high, 0)}, Kernszenario ${fmtMoney(base.low, 0)} bis ${fmtMoney(base.high, 0)}`;

  if (size === "sm") {
    return (
      <div role="img" aria-label={label} title={label} className={cx("relative h-3.5 w-24", className)}>
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-card2" />
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-card3" style={{ left: `${pos(bear.low)}%`, width: `${pos(bull.high) - pos(bear.low)}%` }} />
        <div className="absolute top-1/2 h-[5px] -translate-y-1/2 rounded-full bg-ink2" style={{ left: `${pos(base.low)}%`, width: `${Math.max(2, pos(base.high) - pos(base.low))}%` }} />
        <div className="absolute top-0 h-full w-[2px] -translate-x-1/2 rounded-full bg-blue" style={{ left: `${pos(fair)}%` }} />
        <div className="absolute top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-2 ring-card" style={{ left: `${pos(price)}%` }} />
      </div>
    );
  }

  return (
    <div role="img" aria-label={label} className={cx("relative select-none", className)}>
      <div className="relative h-7">
        <span className="num absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2 py-[3px] text-[11px] font-semibold text-bg" style={{ left: `clamp(40px, ${pos(price)}%, calc(100% - 40px))` }}>
          Kurs {fmtMoney(price, 0)}
        </span>
      </div>
      <div className="relative h-5">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-card2" />
        <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-card3" style={{ left: `${pos(bear.low)}%`, width: `${pos(bull.high) - pos(bear.low)}%` }} />
        <div className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-ink2" style={{ left: `${pos(base.low)}%`, width: `${Math.max(1.5, pos(base.high) - pos(base.low))}%` }} />
        <div className="absolute top-0 h-5 w-[2px] -translate-x-1/2 rounded-full bg-blue" style={{ left: `${pos(fair)}%` }} />
        <div className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-[3px] ring-card" style={{ left: `${pos(price)}%` }} />
      </div>
      <div className="num relative mt-1.5 h-9 whitespace-nowrap text-[11px] text-ink2">
        <span className="absolute top-0" style={{ left: `${pos(bear.low)}%` }}>
          Bear {fmtMoney(bear.low, 0)}
        </span>
        <span className="absolute top-0 -translate-x-1/2 font-medium text-ink" style={{ left: `${(pos(base.low) + pos(base.high)) / 2}%` }}>
          Base {fmtNum(base.low, 0)}–{fmtMoney(base.high, 0)}
        </span>
        <span className="absolute top-0 -translate-x-full" style={{ left: `${pos(bull.high)}%` }}>
          Bull {fmtMoney(bull.high, 0)}
        </span>
        <span className="absolute top-[18px] -translate-x-1/2 font-medium text-blue" style={{ left: `clamp(36px, ${pos(fair)}%, calc(100% - 36px))` }}>
          Fair {fmtMoney(fair, 0)}
        </span>
      </div>
    </div>
  );
}
