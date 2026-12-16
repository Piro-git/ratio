"use client";

// Hand-rolled SVG/HTML charts: light, crisp in light and dark mode, no chart library.

import { useMemo, useRef, useState, type ReactNode } from "react";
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
      <path d={d} fill="none" stroke={color ?? (up ? "var(--green-fill)" : "var(--red-fill)")} strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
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
  const [hover, setHover] = useState<number | null>(null);
  const W = 1000;
  const H = height;
  const pad = { t: 12, b: 24 };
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
          <div className="num text-[17px] font-semibold">{format(s.values[idx])}</div>
        </div>
      ))}
      <div className="ml-auto text-[12px] text-ink2">{labelFormat ? labelFormat(labels[idx]) : labels[idx]}</div>
    </>
  );

  return (
    <div className="relative select-none">
      {legend === "always" ? (
        <div className="mb-2 flex min-h-[44px] flex-wrap items-end gap-x-5 gap-y-1">{legendBody}</div>
      ) : (
        hover != null && (
          <div className="pointer-events-none absolute left-0 right-14 top-0 z-10 flex flex-wrap items-end gap-x-5 rounded-xl bg-card/90 px-2 py-1 backdrop-blur">{legendBody}</div>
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
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label={`Verlauf ${series.map((s) => s.name).join(", ")}`}>
            {ticks.map((t) => (
              <line key={t} x1={0} x2={W} y1={y(t)} y2={y(t)} stroke="var(--line)" vectorEffect="non-scaling-stroke" />
            ))}
            {baseline != null && (
              <line x1={0} x2={W} y1={y(baseline)} y2={y(baseline)} stroke="var(--ink3)" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
            )}
            {series.map((s, si) => {
              const d = s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join("");
              return (
                <g key={s.name}>
                  {area && si === 0 && series.length === 1 && (
                    <path d={`${d}L${W},${H - pad.b}L0,${H - pad.b}Z`} fill={s.color} opacity={0.08} />
                  )}
                  <path d={d} fill="none" stroke={s.color} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                </g>
              );
            })}
            {hover != null && <line x1={x(idx)} x2={x(idx)} y1={pad.t} y2={H - pad.b} stroke="var(--ink3)" vectorEffect="non-scaling-stroke" />}
          </svg>
          {hover != null &&
            series.map((s) => (
              <span
                key={s.name}
                className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card"
                style={{ left: `${(x(idx) / W) * 100}%`, top: y(s.values[idx]), background: s.color }}
              />
            ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between text-[11px] text-ink3">
            {xLabels.map((i, k) => (
              <span key={k}>{labelFormat ? labelFormat(labels[i]) : labels[i]}</span>
            ))}
          </div>
        </div>
        {ticks.map((t) => (
          <span key={t} className="num pointer-events-none absolute right-0 w-[52px] -translate-y-1/2 text-right text-[11px] text-ink3" style={{ top: y(t) }}>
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
    <div>
      <div className="flex items-end gap-[6px]" style={{ height }} onPointerLeave={() => setHover(null)}>
        {data.map((d, i) => {
          const h = (Math.abs(d.value) / max) * (hasNeg ? height * 0.68 : height - 18);
          const active = hover === i || (hover == null && highlightLast && i === data.length - 1);
          return (
            <div key={d.label} className="relative flex h-full flex-1 flex-col" onPointerEnter={() => setHover(i)}>
              <div className="relative" style={{ height: posH }}>
                {d.value >= 0 && (
                  <div
                    className="absolute inset-x-0 bottom-0 rounded-t-[5px] transition-opacity"
                    style={{ height: h, background: color, opacity: active || hover == null ? 1 : 0.45 }}
                  />
                )}
                {active && (
                  <span className="num absolute inset-x-[-20px] text-center text-[11px] font-semibold" style={{ bottom: d.value >= 0 ? h + 2 : 2 }}>
                    {format(d.value)}
                  </span>
                )}
              </div>
              {hasNeg && (
                <div className="relative border-t border-line" style={{ height: height - posH }}>
                  {d.value < 0 && (
                    <div className="absolute inset-x-0 top-0 rounded-b-[5px]" style={{ height: h, background: "var(--red-fill)", opacity: active || hover == null ? 1 : 0.45 }} />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-[6px]">
        {data.map((d, i) => (
          <span key={d.label} className={cx("flex-1 truncate text-center text-[11px]", hover === i ? "font-semibold text-ink" : "text-ink3")}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------- Donut ----------

export function Donut({ parts, size = 160, thickness = 22, center }: { parts: { label: string; value: number; color: string }[]; size?: number; thickness?: number; center?: ReactNode }) {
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
              strokeDasharray={`${Math.max(0, len - 2)} ${c}`}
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
    <div className={cx("h-2 overflow-hidden rounded-full bg-card2", className)}>
      <div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }} />
    </div>
  );
}

export const SERIES_COLORS = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)"];
