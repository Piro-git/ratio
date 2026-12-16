"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, CornerDownLeft, Search, Sparkles } from "lucide-react";
import { getCompanies } from "@/lib/data/companies";
import { LESSONS } from "@/lib/data/lessons";
import { fmtMoney } from "@/lib/format";
import { useUI } from "@/lib/ui";
import { NAV } from "./nav";
import { cx, Delta, TickerMark } from "../ui";

interface Item {
  id: string;
  group: string;
  label: string;
  sub?: string;
  href?: string;
  action?: () => void;
  render?: "company" | "lesson" | "page" | "ask";
  ticker?: string;
  price?: number;
  change?: number;
}

export function CommandPalette() {
  const open = useUI((s) => s.paletteOpen);
  if (!open || typeof document === "undefined") return null;
  return <Palette />;
}

function Palette() {
  const setOpen = useUI((s) => s.setPalette);
  const openAsk = useUI((s) => s.openAsk);
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const items = useMemo<Item[]>(() => {
    const s = q.trim().toLowerCase();
    const companies = getCompanies()
      .filter((c) => !s || c.ticker.toLowerCase().startsWith(s) || c.name.toLowerCase().includes(s) || c.industry.toLowerCase().includes(s))
      .slice(0, s ? 8 : 5)
      .map<Item>((c) => ({
        id: c.ticker, group: "Aktien", label: c.name, sub: c.ticker, href: `/aktie/${c.ticker}`,
        render: "company", ticker: c.ticker, price: c.price, change: c.change1d,
      }));
    const lessons = LESSONS.filter((l) => !s || l.title.toLowerCase().includes(s) || l.summary.toLowerCase().includes(s))
      .slice(0, s ? 4 : 2)
      .map<Item>((l) => ({ id: l.slug, group: "Lernen", label: l.title, sub: `${l.minutes} Min.`, href: `/lernen/${l.slug}`, render: "lesson" }));
    const pages = [...NAV, { href: "/profil", label: "Profil" }]
      .filter((p) => !s || p.label.toLowerCase().includes(s))
      .map<Item>((p) => ({ id: p.href, group: "Bereiche", label: p.label, href: p.href, render: "page" }));
    const askItem: Item[] = s
      ? [{ id: "ask", group: "Frag Ratio", label: `„${q.trim()}“ fragen`, render: "ask", action: () => openAsk(q.trim()) }]
      : [];
    return [...companies, ...askItem, ...lessons, ...(s ? pages : [])];
  }, [q, openAsk]);

  const go = (it: Item) => {
    setOpen(false);
    if (it.action) it.action();
    else if (it.href) router.push(it.href);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <div role="dialog" aria-modal="true" aria-label="Suche" className="sheet-in relative w-full max-w-xl overflow-hidden rounded-[18px] bg-card shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={20} className="text-ink2" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((v) => Math.min(items.length - 1, v + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((v) => Math.max(0, v - 1));
              } else if (e.key === "Enter" && items[sel]) {
                go(items[sel]);
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
            placeholder="Aktie, Kennzahl oder Frage …"
            className="h-14 flex-1 bg-transparent text-[17px] outline-none placeholder:text-ink3"
            aria-label="Suchbegriff"
          />
          <kbd className="rounded bg-card2 px-1.5 py-0.5 text-[11px] text-ink2">esc</kbd>
        </div>
        <ul className="max-h-[56vh] overflow-y-auto p-2" role="listbox">
          {items.length === 0 && <li className="px-3 py-8 text-center text-[15px] text-ink2">Nichts gefunden. Im Prototyp gibt es 12 US-Aktien.</li>}
          {items.map((it, i) => {
            const header = i === 0 || items[i - 1].group !== it.group ? it.group : null;
            return (
              <li key={it.group + it.id}>
                {header && <p className="px-3 pb-1 pt-2 text-[12px] font-semibold text-ink2">{header}</p>}
                <button
                  role="option"
                  aria-selected={i === sel}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => go(it)}
                  className={cx("flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left", i === sel && "bg-blue/10")}
                >
                  {it.render === "company" && <TickerMark ticker={it.ticker!} size={32} />}
                  {it.render === "lesson" && <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-card2"><BookOpen size={16} /></span>}
                  {it.render === "ask" && <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#5e5ce6]/12 text-[#5e5ce6]"><Sparkles size={16} /></span>}
                  {it.render === "page" && <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-card2"><CornerDownLeft size={15} /></span>}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{it.label}</span>
                    {it.sub && <span className="block text-[13px] text-ink2">{it.sub}</span>}
                  </span>
                  {it.price != null && (
                    <span className="text-right">
                      <span className="num block text-[14px] font-medium">{fmtMoney(it.price)}</span>
                      <Delta value={it.change} className="text-[12px]" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>,
    document.body,
  );
}
