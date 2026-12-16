"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, Info, Lock, X } from "lucide-react";
import { GLOSSARY } from "@/lib/data/glossary";
import { fmtPct } from "@/lib/format";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Card({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className={cx("card p-5", className)}>
      {children}
    </section>
  );
}

export function PageHeader({ eyebrow, title, sub, action }: { eyebrow?: string; title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="text-[13px] font-semibold uppercase tracking-wide text-ink2">{eyebrow}</p>}
        <h1 className="text-[34px] font-bold leading-tight md:text-[40px]">{title}</h1>
        {sub && <p className="mt-1 max-w-2xl text-[15px] text-ink2">{sub}</p>}
      </div>
      {action}
    </header>
  );
}

export function SectionTitle({ title, href, linkLabel = "Alle", action, info }: { title: string; href?: string; linkLabel?: string; action?: ReactNode; info?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-1.5 text-[20px] font-semibold">
        {title}
        {info && <InfoButton k={info} />}
      </h2>
      {href ? (
        <Link href={href} className="flex items-center text-[15px] text-blue hover:underline">
          {linkLabel}
          <ChevronRight size={16} />
        </Link>
      ) : (
        action
      )}
    </div>
  );
}

export function Segmented<T extends string>({
  options, value, onChange, size = "md", className, label,
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  size?: "sm" | "md";
  className?: string;
  label?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cx("inline-flex rounded-[10px] bg-card3/70 p-[2px]", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "rounded-[8px] font-medium transition-all",
              size === "sm" ? "px-2.5 py-1 text-[13px]" : "px-3.5 py-1.5 text-[14px]",
              active ? "bg-card text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]" : "text-ink2 hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Chip({ active, onClick, children, className }: { active?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        "shrink-0 rounded-full px-3.5 py-1.5 text-[14px] font-medium transition-colors",
        active ? "bg-ink text-bg" : "bg-card text-ink shadow-[var(--shadow)] hover:bg-card2",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Delta({ value, d = 2, className, arrow }: { value: number | null | undefined; d?: number; className?: string; arrow?: boolean }) {
  if (value == null || !Number.isFinite(value)) return <span className={cx("text-ink2", className)}>–</span>;
  const tone = value > 0.00005 ? "text-green" : value < -0.00005 ? "text-red" : "text-ink2";
  return (
    <span className={cx("num font-medium", tone, className)}>
      {arrow && (value > 0 ? "▲ " : value < 0 ? "▼ " : "")}
      {fmtPct(value, d, true)}
    </span>
  );
}

export function Badge({ tone = "neutral", children, className }: { tone?: "neutral" | "green" | "red" | "orange" | "blue"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "bg-card2 text-ink2",
    green: "bg-green/12 text-green",
    red: "bg-red/12 text-red",
    orange: "bg-orange/12 text-orange",
    blue: "bg-blue/12 text-blue",
  };
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold", tones[tone], className)}>{children}</span>;
}

export function PlusBadge() {
  return (
    <span className="inline-flex items-center rounded-md bg-gradient-to-r from-[#5e5ce6] to-[#0a84ff] px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-white">
      Plus
    </span>
  );
}

export function Button({
  children, onClick, variant = "primary", size = "md", className, type = "button", disabled, href,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  href?: string;
}) {
  const cls = cx(
    "inline-flex items-center justify-center gap-1.5 rounded-full font-semibold transition-all active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100",
    size === "sm" ? "px-3 py-1.5 text-[13px]" : "px-4.5 py-2.5 text-[15px]",
    variant === "primary" && "bg-blue text-white hover:brightness-110",
    variant === "secondary" && "bg-card2 text-ink hover:bg-card3",
    variant === "ghost" && "text-blue hover:bg-blue/8",
    variant === "danger" && "bg-red/10 text-red hover:bg-red/15",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

const MARK_COLORS = ["#0a84ff", "#5e5ce6", "#ff9f0a", "#30b0c7", "#34c759", "#ff375f", "#bf5af2", "#64d2ff", "#ac8e68", "#ff6b35", "#32ade6", "#8e8e93"];

export function TickerMark({ ticker, size = 40 }: { ticker: string; size?: number }) {
  let h = 0;
  for (const ch of ticker) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const color = MARK_COLORS[h % MARK_COLORS.length];
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center font-bold text-white"
      style={{
        width: size, height: size, borderRadius: size * 0.28, fontSize: size * (ticker.length > 3 ? 0.26 : 0.32),
        background: `linear-gradient(145deg, ${color}, color-mix(in srgb, ${color} 70%, #000))`,
      }}
    >
      {ticker.slice(0, 4)}
    </span>
  );
}

export function Stat({ label, value, sub, info, className }: { label: string; value: ReactNode; sub?: ReactNode; info?: string; className?: string }) {
  return (
    <div className={cx("min-w-0", className)}>
      <div className="flex items-center gap-1 text-[13px] text-ink2">
        <span className="truncate">{label}</span>
        {info && <InfoButton k={info} />}
      </div>
      <div className="num mt-0.5 text-[22px] font-semibold leading-tight">{value}</div>
      {sub && <div className="mt-0.5 text-[13px] text-ink2">{sub}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {icon && <div className="mb-3 text-ink3">{icon}</div>}
      <p className="text-[17px] font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-[15px] text-ink2">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ---------- Sheet (modal on desktop, bottom sheet on mobile) ----------

export function Sheet({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <div className="absolute inset-0 bg-black/35 backdrop-blur-[2px]" onClick={onClose} />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cx(
          "sheet-in relative max-h-[88vh] w-full overflow-y-auto rounded-t-[22px] bg-card p-6 shadow-2xl outline-none md:rounded-[22px]",
          wide ? "md:max-w-2xl" : "md:max-w-lg",
        )}
      >
        <div className="mx-auto -mt-3 mb-3 h-1.5 w-10 rounded-full bg-card3 md:hidden" />
        <div className="mb-4 flex items-start justify-between gap-4">
          {title && (
            <h2 id={titleId} className="text-[22px] font-bold">
              {title}
            </h2>
          )}
          <button onClick={onClose} aria-label="Schließen" className="ml-auto rounded-full bg-card2 p-1.5 text-ink2 hover:text-ink">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

// ---------- Info-Sheet for every metric ----------

export function InfoButton({ k, className }: { k: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const g = GLOSSARY[k];
  if (!g) return null;
  return (
    <>
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={`Was bedeutet ${g.name}?`}
        className={cx("inline-flex rounded-full text-ink3 hover:text-blue", className)}
      >
        <Info size={14} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={g.name}>
        <p className="text-[17px] font-medium">{g.short}</p>
        {g.formula && (
          <div className="mt-4 rounded-2xl bg-card2 px-4 py-3">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-ink2">Formel</p>
            <p className="mt-1 font-mono text-[14px]">{g.formula}</p>
          </div>
        )}
        <p className="mt-4 text-[15px] leading-relaxed text-ink">{g.meaning}</p>
        {g.good && (
          <p className="mt-3 text-[15px] leading-relaxed">
            <span className="font-semibold">Einordnung: </span>
            <span className="text-ink2">{g.good}</span>
          </p>
        )}
        {g.watch && (
          <p className="mt-3 text-[15px] leading-relaxed">
            <span className="font-semibold">Achtung: </span>
            <span className="text-ink2">{g.watch}</span>
          </p>
        )}
        {g.lesson && (
          <Link href={`/lernen/${g.lesson}`} onClick={() => setOpen(false)} className="mt-5 flex items-center justify-between rounded-2xl bg-blue/8 px-4 py-3 text-[15px] font-medium text-blue">
            Lektion dazu öffnen
            <ChevronRight size={18} />
          </Link>
        )}
      </Sheet>
    </>
  );
}

// ---------- Slider ----------

export function Slider({
  label, value, min, max, step, onChange, format, fill, info, hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
  fill?: string;
  info?: string;
  hint?: string;
}) {
  const id = useId();
  const p = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="flex min-w-0 items-center gap-1 text-[14px] text-ink2">
          <span className="truncate">{label}</span>
          {info && <InfoButton k={info} />}
        </label>
        <span className="num shrink-0 whitespace-nowrap text-[17px] font-semibold">{format(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--p" as string]: `${p}%`, ...(fill ? { ["--fill" as string]: fill } : {}) }}
      />
      {hint && <p className="-mt-1 text-[12px] text-ink3">{hint}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx("relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors", checked ? "bg-green-fill" : "bg-card3")}
    >
      <span className={cx("absolute top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-[2px]")} />
    </button>
  );
}

export function UpgradeHint({ text, compact }: { text: string; compact?: boolean }) {
  return (
    <div className={cx("flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#5e5ce6]/10 to-[#0a84ff]/10", compact ? "px-3 py-2" : "px-4 py-3")}>
      <Lock size={16} className="shrink-0 text-[#5e5ce6]" />
      <p className="flex-1 text-[14px] text-ink">{text}</p>
      <Link href="/profil#abo" className="shrink-0 text-[14px] font-semibold text-blue">
        Plus testen
      </Link>
    </div>
  );
}

export function StatusDot({ status }: { status: "good" | "ok" | "bad" | "na" }) {
  const c = { good: "bg-green-fill", ok: "bg-orange-fill", bad: "bg-red-fill", na: "bg-ink3" }[status];
  return <span className={cx("inline-block h-2.5 w-2.5 shrink-0 rounded-full", c)} />;
}
