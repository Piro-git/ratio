"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, Info, Lock, X } from "lucide-react";
import { getCompany } from "@/lib/data/companies";
import { GLOSSARY } from "@/lib/data/glossary";
import { fmtPct } from "@/lib/format";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

// ---------- Surfaces ----------

/** Content-layer card. With `title`, renders a consistent header; `flush` removes body padding (tables). */
export function Card({
  className, children, id, title, sub, action, info, flush, bodyClassName,
}: {
  className?: string;
  children: ReactNode;
  id?: string;
  title?: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
  info?: string;
  flush?: boolean;
  bodyClassName?: string;
}) {
  if (title == null) {
    return (
      <section id={id} className={cx("card p-5", className)}>
        {children}
      </section>
    );
  }
  return (
    <section id={id} className={cx("card flex flex-col", className)}>
      <header className={cx("flex items-start justify-between gap-3 px-5 pt-4", flush ? "pb-3" : "pb-1")}>
        <div className="min-w-0">
          <h2 className="flex items-center gap-1.5 text-[15px] font-semibold tracking-[-0.01em]">
            {title}
            {info && <InfoButton k={info} />}
          </h2>
          {sub && <p className="mt-0.5 text-[13px] text-ink2">{sub}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </header>
      <div className={cx(flush ? "flex-1" : "flex-1 px-5 pb-5 pt-2", bodyClassName)}>{children}</div>
    </section>
  );
}

export function PageHeader({ eyebrow, title, sub, action, children }: { eyebrow?: ReactNode; title: ReactNode; sub?: ReactNode; action?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <p className="mb-1 text-[13px] font-medium text-ink2">{eyebrow}</p>}
          <h1 className="text-[28px] font-bold leading-[1.1] md:text-[32px]">{title}</h1>
          {sub && <p className="mt-1.5 max-w-2xl text-[15px] text-ink2">{sub}</p>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </header>
  );
}

export function SectionTitle({ title, href, linkLabel = "Alle", action, info, className }: { title: ReactNode; href?: string; linkLabel?: string; action?: ReactNode; info?: string; className?: string }) {
  return (
    <div className={cx("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="flex items-center gap-1.5 text-[17px] font-semibold tracking-[-0.015em]">
        {title}
        {info && <InfoButton k={info} />}
      </h2>
      {href ? <TextLink href={href}>{linkLabel}</TextLink> : action}
    </div>
  );
}

export function TextLink({ href, children, className, onClick }: { href: string; children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className={cx("inline-flex items-center gap-0.5 text-[13px] font-medium text-blue hover:underline", className)}>
      {children}
      <ChevronRight size={14} className="-mr-0.5" />
    </Link>
  );
}

// ---------- Controls ----------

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
    <div role="radiogroup" aria-label={label} className={cx("inline-flex rounded-[9px] bg-card2 p-[2px]", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cx(
              "whitespace-nowrap rounded-[7px] font-medium transition-[background-color,color,box-shadow] duration-150",
              size === "sm" ? "h-7 px-2.5 text-[12.5px]" : "h-8 px-3.5 text-[13px]",
              active ? "bg-[var(--thumb)] text-ink shadow-[0_1px_2px_rgba(0,0,0,0.12),0_0_0_0.5px_rgba(0,0,0,0.04)]" : "text-ink2 hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Link-based segmented control for sub-sections (Märkte, Aktie). */
export function SubNav({ items, active, label, className }: { items: { href: string; label: ReactNode }[]; active: string | null; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={cx("no-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0", className)}>
      <div className="inline-flex rounded-[10px] bg-card2 p-[3px]">
        {items.map((it) => {
          const on = it.href === active;
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={on ? "page" : undefined}
              className={cx(
                "whitespace-nowrap rounded-[8px] px-3.5 py-1.5 text-[13.5px] font-medium transition-[background-color,color,box-shadow] duration-150",
                on ? "bg-[var(--thumb)] text-ink shadow-[0_1px_2px_rgba(0,0,0,0.12),0_0_0_0.5px_rgba(0,0,0,0.04)]" : "text-ink2 hover:text-ink",
              )}
            >
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Chip({ active, onClick, children, className }: { active?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        "h-8 shrink-0 whitespace-nowrap rounded-full px-3 text-[13px] font-medium transition-colors",
        active ? "bg-ink text-bg" : "bg-card2 text-ink hover:bg-card3",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Button({
  children, onClick, variant = "primary", size = "md", className, type = "button", disabled, href, ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  href?: string;
  ariaLabel?: string;
}) {
  const cls = cx(
    "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-[background-color,transform,filter] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40",
    size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
    variant === "primary" && "bg-blue text-white hover:brightness-110",
    variant === "secondary" && "bg-card2 text-ink hover:bg-card3",
    variant === "outline" && "border border-line-strong bg-card text-ink hover:bg-card2",
    variant === "ghost" && "text-blue hover:bg-blue/8",
    variant === "danger" && "bg-red/10 text-red hover:bg-red/15",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

export function IconButton({ label, onClick, children, className, href }: { label: string; onClick?: () => void; children: ReactNode; className?: string; href?: string }) {
  const cls = cx("inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink2 transition-colors hover:bg-card2 hover:text-ink", className);
  if (href) {
    return (
      <Link href={href} aria-label={label} title={label} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button onClick={onClick} aria-label={label} title={label} className={cls}>
      {children}
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-[5px] border border-line bg-card px-1.5 py-px font-sans text-[11px] font-medium text-ink2">{children}</kbd>;
}

// ---------- Data atoms ----------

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
    green: "bg-green/10 text-green",
    red: "bg-red/10 text-red",
    orange: "bg-orange/10 text-orange",
    blue: "bg-blue/10 text-blue",
  };
  return <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-1.5 py-[2px] text-[12px] font-medium", tones[tone], className)}>{children}</span>;
}

/** Signal with a coloured dot and a word, never colour alone. */
export function Signal({ tone, children, className }: { tone: "green" | "red" | "orange" | "blue" | "neutral"; children: ReactNode; className?: string }) {
  const dot = { green: "bg-green-fill", red: "bg-red-fill", orange: "bg-orange-fill", blue: "bg-blue", neutral: "bg-ink3" }[tone];
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium text-ink2", className)}>
      <span className={cx("h-1.5 w-1.5 rounded-full", dot)} />
      {children}
    </span>
  );
}

export function PlusBadge() {
  return (
    <span className="inline-flex items-center rounded-[5px] border border-line-strong px-1 py-px text-[10px] font-semibold uppercase leading-none tracking-[0.06em] text-ink2">
      Plus
    </span>
  );
}

/** Neutral monogram for a company. Colour stays out of identity marks so it can carry meaning elsewhere. */
export function TickerMark({ ticker, size = 36 }: { ticker: string; size?: number }) {
  const name = getCompany(ticker)?.name ?? ticker;
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center border border-line bg-card2 font-semibold text-ink"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.27), fontSize: Math.round(size * 0.42) }}
    >
      {name.charAt(0)}
    </span>
  );
}

export function Stat({ label, value, sub, info, className }: { label: string; value: ReactNode; sub?: ReactNode; info?: string; className?: string }) {
  return (
    <div className={cx("min-w-0", className)}>
      <div className="flex items-center gap-1 text-[12.5px] text-ink2">
        <span className="truncate">{label}</span>
        {info && <InfoButton k={info} />}
      </div>
      <div className="num mt-1 text-[19px] font-semibold leading-tight tracking-[-0.015em]">{value}</div>
      {sub && <div className="mt-0.5 text-[12.5px] text-ink2">{sub}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {icon && <div className="mb-3 text-ink2">{icon}</div>}
      <p className="text-[15px] font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-[14px] text-ink2">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ---------- Sheet (centered panel on desktop, bottom sheet on mobile) ----------

export function Sheet({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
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
      <div className="fade-in absolute inset-0 bg-black/30" onClick={onClose} />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={cx(
          "glass-strong sheet-in relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-[26px] outline-none md:rounded-[24px]",
          wide ? "md:max-w-2xl" : "md:max-w-lg",
        )}
      >
        <div className="mx-auto mt-2 h-[5px] w-9 rounded-full bg-card3 md:hidden" />
        <div className="flex items-center justify-between gap-4 px-6 pb-2 pt-4 md:pt-5">
          {title && (
            <h2 id={titleId} className="text-[19px] font-semibold">
              {title}
            </h2>
          )}
          <button onClick={onClose} aria-label="Schließen" className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-card2 text-ink2 transition-colors hover:bg-card3 hover:text-ink">
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>
        <div className="thin-scrollbar flex-1 overflow-y-auto px-6 pb-6 pt-2">{children}</div>
        {footer && <div className="border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

// ---------- Info sheet for every metric ----------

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
        className={cx("inline-flex shrink-0 rounded-full text-ink2/75 transition-colors hover:text-blue", className)}
      >
        <Info size={13} strokeWidth={2} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={g.name}>
        <p className="text-[16px] font-medium leading-snug">{g.short}</p>
        {g.formula && (
          <div className="mt-4 rounded-[14px] border border-line bg-card px-4 py-3">
            <p className="text-[12px] font-medium text-ink2">Formel</p>
            <p className="mt-1 font-mono text-[13.5px]">{g.formula}</p>
          </div>
        )}
        <p className="mt-4 text-[15px] leading-relaxed">{g.meaning}</p>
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
          <Link href={`/lernen/${g.lesson}`} onClick={() => setOpen(false)} className="mt-5 flex items-center justify-between rounded-[14px] bg-card2 px-4 py-3 text-[15px] font-medium transition-colors hover:bg-card3">
            Lektion dazu öffnen
            <ChevronRight size={17} className="text-ink2" />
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
        <label htmlFor={id} className="flex min-w-0 items-center gap-1 text-[13px] text-ink2">
          <span className="truncate">{label}</span>
          {info && <InfoButton k={info} />}
        </label>
        <span className="num shrink-0 whitespace-nowrap text-[15px] font-semibold">{format(value)}</span>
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
      {hint && <p className="-mt-0.5 text-[12px] text-ink2">{hint}</p>}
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
      className={cx("relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200", checked ? "bg-green-fill" : "bg-card3")}
    >
      <span className={cx("absolute top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.15),0_1px_1px_rgba(0,0,0,0.16)] transition-[left] duration-200", checked ? "left-[22px]" : "left-[2px]")} />
    </button>
  );
}

export function UpgradeHint({ text, compact }: { text: string; compact?: boolean }) {
  return (
    <div className={cx("flex items-center gap-3 rounded-[14px] border border-line bg-card2/60", compact ? "px-3 py-2" : "px-4 py-3")}>
      <Lock size={15} className="shrink-0 text-ink2" />
      <p className="flex-1 text-[13.5px] text-ink">{text}</p>
      <Link href="/einstellungen#abo" className="shrink-0 text-[13.5px] font-medium text-blue hover:underline">
        Plus testen
      </Link>
    </div>
  );
}

export function StatusDot({ status }: { status: "good" | "ok" | "bad" | "na" }) {
  const c = { good: "bg-green-fill", ok: "bg-orange-fill", bad: "bg-red-fill", na: "bg-ink3" }[status];
  return <span className={cx("inline-block h-2 w-2 shrink-0 rounded-full", c)} />;
}
