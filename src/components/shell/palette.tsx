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
import { cx, Delta, Kbd } from "../ui";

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

const PAGES = [
  ...NAV.map((n) => ({ href: n.href, label: n.label })),
  { href: "/maerkte/screener", label: "Screener" },
  { href: "/maerkte/vergleich", label: "Vergleich" },
  { href: "/einstellungen", label: "Einstellungen" },
];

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
      .slice(0, s ? 8 : 6)
      .map<Item>((c) => ({
        id: c.ticker, group: "Aktien", label: c.name, sub: c.ticker, href: `/aktie/${c.ticker}`,
        render: "company", ticker: c.ticker, price: c.price, change: c.change1d,
      }));
    const lessons = LESSONS.filter((l) => !s || l.title.toLowerCase().includes(s) || l.summary.toLowerCase().includes(s))
      .slice(0, s ? 4 : 2)
      .map<Item>((l) => ({ id: l.slug, group: "Lernen", label: l.title, sub: `${l.minutes} Min. · ${l.question}`, href: `/lernen/${l.slug}`, render: "lesson" }));
    const pages = PAGES.filter((p) => !s || p.label.toLowerCase().includes(s)).map<Item>((p) => ({ id: p.href, group: "Gehe zu", label: p.label, href: p.href, render: "page" }));
    const askItem: Item[] = s ? [{ id: "ask", group: "Frag Ratio", label: `„${q.trim()}“ fragen`, render: "ask", action: () => openAsk(q.trim()) }] : [];
    return [...companies, ...askItem, ...lessons, ...(s ? pages : [])];
  }, [q, openAsk]);

  const go = (it: Item) => {
    setOpen(false);
    if (it.action) it.action();
    else if (it.href) router.push(it.href);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center p-3 pt-[10vh] md:p-4 md:pt-[14vh]">
      <div className="fade-in absolute inset-0 bg-black/25" onClick={() => setOpen(false)} />
      <div role="dialog" aria-modal="true" aria-label="Suche" className="glass-strong sheet-in relative w-full max-w-[600px] overflow-hidden rounded-[22px]">
        <div className="flex items-center gap-3 border-b border-line px-5">
          <Search size={18} strokeWidth={2.1} className="text-ink2" />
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
            placeholder="Aktie, Kennzahl oder Frage"
            className="h-14 flex-1 bg-transparent text-[17px] outline-none placeholder:text-ink2"
            aria-label="Suchbegriff"
            role="combobox"
            aria-expanded
            aria-controls="palette-results"
          />
          <Kbd>esc</Kbd>
        </div>
        <ul id="palette-results" className="thin-scrollbar max-h-[56vh] overflow-y-auto p-2" role="listbox">
          {items.length === 0 && <li className="px-3 py-10 text-center text-[14px] text-ink2">Nichts gefunden. Im Prototyp gibt es 12 US-Aktien.</li>}
          {items.map((it, i) => {
            const header = i === 0 || items[i - 1].group !== it.group ? it.group : null;
            return (
              <li key={it.group + it.id}>
                {header && <p className="px-3 pb-1 pt-3 text-[12px] font-medium text-ink2 first:pt-1">{header}</p>}
                <button
                  role="option"
                  aria-selected={i === sel}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => go(it)}
                  className={cx("flex w-full items-center gap-3 rounded-[12px] px-3 py-2 text-left transition-colors", i === sel && "bg-card3")}
                >
                  {it.render === "company" && <span className="ticker w-14 shrink-0 text-[13px]">{it.ticker}</span>}
                  {it.render === "lesson" && <BookOpen size={16} className="w-14 shrink-0 text-ink2" />}
                  {it.render === "ask" && <Sparkles size={16} className="w-14 shrink-0 text-ink2" />}
                  {it.render === "page" && <CornerDownLeft size={15} className="w-14 shrink-0 text-ink2" />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-medium">{it.label}</span>
                    {it.sub && it.render !== "company" && <span className="block truncate text-[12.5px] text-ink2">{it.sub}</span>}
                  </span>
                  {it.price != null && (
                    <span className="text-right">
                      <span className="num block text-[13.5px] font-medium">{fmtMoney(it.price)}</span>
                      <Delta value={it.change} className="text-[12px]" />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-line px-5 py-2.5 text-[12px] text-ink2">
          <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> auswählen</span>
          <span className="flex items-center gap-1.5"><Kbd>↵</Kbd> öffnen</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
