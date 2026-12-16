"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, Suspense, useSyncExternalStore } from "react";
import { ChevronRight, Globe, GraduationCap, LayoutGrid, Newspaper, Plus, Search, Settings, Sparkles } from "lucide-react";
import { getCompany } from "@/lib/data/companies";
import { getLesson } from "@/lib/data/lessons";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { cx, Delta, Kbd, PlusBadge } from "../ui";

/*
  Information architecture: four places, each answering one question.
  Übersicht  – Wie steht mein Geld, und was ist heute wichtig?   (Depot, Watchlist, Signale, Termine)
  Märkte     – Was gibt es, und wie schneidet es ab?             (Sektoren, Screener, Vergleich)
  News       – Was passiert, und was bedeutet es für mich?        (Meldungen mit Einordnung, Kalender)
  Lernen     – Wie funktioniert das?                              (Lernpfad, Glossar)
  Every stock page is reachable from search (⌘K), the sidebar watchlist and any list.
*/
export const NAV = [
  { href: "/", label: "Übersicht", icon: LayoutGrid },
  { href: "/maerkte", label: "Märkte", icon: Globe },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/lernen", label: "Lernen", icon: GraduationCap },
] as const;

function isActive(href: string, path: string | null) {
  if (!path) return false;
  return href === "/" ? path === "/" : path.startsWith(href);
}

// ---------- Scroll state for the scroll edge effect ----------

const subscribeScroll = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};
function useScrolled() {
  return useSyncExternalStore(subscribeScroll, () => window.scrollY > 4, () => false);
}

// ---------- Brand ----------

/** Two bars in proportion: the ratio mark. Monochrome, appears once per screen. */
export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <rect width="24" height="24" rx="7" fill="var(--ink)" />
      <rect x="6" y="7.5" width="7.5" height="3" rx="1.5" fill="var(--bg)" />
      <rect x="6" y="13.5" width="12" height="3" rx="1.5" fill="var(--bg)" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-[8px]" aria-label="Ratio, zur Übersicht">
      <LogoMark />
      <span className="text-[16px] font-semibold tracking-[-0.02em]">Ratio</span>
    </Link>
  );
}

// ---------- Sidebar (desktop, floating glass) ----------

function SideLinks({ path }: { path: string | null }) {
  return (
    <nav className="flex flex-col gap-px" aria-label="Hauptnavigation">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, path);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[14px] font-medium transition-colors",
              active ? "bg-card3 text-ink" : "text-ink2 hover:bg-card2 hover:text-ink",
            )}
          >
            <Icon size={17} strokeWidth={active ? 2.2 : 1.9} className={active ? "text-blue" : undefined} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SideWatchlist({ path }: { path: string | null }) {
  const watchlist = useStore((s) => s.watchlist);
  const setPalette = useUI((s) => s.setPalette);
  const list = watchlist.map((t) => getCompany(t)).filter((c): c is NonNullable<typeof c> => !!c);
  return (
    <div className="mt-6">
      <div className="mb-1 flex items-center justify-between px-2.5">
        <p className="text-[12px] font-semibold text-ink2">Watchlist</p>
        <button onClick={() => setPalette(true)} aria-label="Aktie suchen und hinzufügen" title="Aktie hinzufügen" className="flex h-6 w-6 items-center justify-center rounded-full text-ink2 hover:bg-card2 hover:text-ink">
          <Plus size={14} strokeWidth={2.2} />
        </button>
      </div>
      {list.length === 0 ? (
        <p className="px-2.5 py-2 text-[12.5px] text-ink2">Markiere Aktien mit dem Stern, um sie hier zu sehen.</p>
      ) : (
        <ul className="flex flex-col gap-px">
          {list.map((c) => {
            const active = !!path?.startsWith(`/aktie/${c.ticker}`);
            return (
              <li key={c.ticker}>
                <Link
                  href={`/aktie/${c.ticker}`}
                  aria-current={active ? "page" : undefined}
                  className={cx("flex h-9 items-center gap-2 rounded-[10px] px-2.5 transition-colors", active ? "bg-card3" : "hover:bg-card2")}
                >
                  <span className="ticker w-14 text-[12.5px]">{c.ticker}</span>
                  <span className="num ml-auto text-[12.5px] text-ink2">{c.price.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  <Delta value={c.change1d} d={1} className="w-[52px] text-right text-[12px]" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function SidebarBody({ path }: { path: string | null }) {
  return (
    <>
      <SideLinks path={path} />
      <SideWatchlist path={path} />
    </>
  );
}

function ActiveSidebarBody() {
  return <SidebarBody path={usePathname()} />;
}

export function Sidebar() {
  const plan = useStore((s) => s.plan);
  return (
    <aside className="glass fixed inset-y-2 left-2 z-30 hidden w-[248px] flex-col rounded-[20px] px-2.5 pb-2.5 pt-4 lg:flex">
      <div className="px-2.5 pb-5">
        <Logo />
      </div>
      <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto">
        <Suspense fallback={<SidebarBody path={null} />}>
          <ActiveSidebarBody />
        </Suspense>
      </div>
      <Link href="/einstellungen" className="mt-2 flex items-center gap-2.5 rounded-[12px] px-2.5 py-2 transition-colors hover:bg-card2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-card3 text-[12px] font-semibold">D</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium">Demo-Konto</span>
          <span className="flex items-center gap-1.5 text-[12px] text-ink2">{plan === "plus" ? <><PlusBadge /> aktiv</> : "Free-Plan"}</span>
        </span>
        <Settings size={15} className="text-ink2" />
      </Link>
    </aside>
  );
}

// ---------- Toolbar (desktop) ----------

function crumbs(path: string | null): { label: string; href?: string }[] {
  if (!path || path === "/") return [{ label: "Übersicht" }];
  const seg = path.split("/").filter(Boolean);
  switch (seg[0]) {
    case "maerkte": {
      const sub = { screener: "Screener", vergleich: "Vergleich" }[seg[1] as "screener" | "vergleich"];
      return sub ? [{ label: "Märkte", href: "/maerkte" }, { label: sub }] : [{ label: "Märkte" }];
    }
    case "news":
      return [{ label: "News" }];
    case "lernen": {
      const l = seg[1] ? getLesson(seg[1]) : undefined;
      return l ? [{ label: "Lernen", href: "/lernen" }, { label: l.title }] : [{ label: "Lernen" }];
    }
    case "aktie": {
      const c = seg[1] ? getCompany(seg[1]) : undefined;
      return [{ label: "Aktien", href: "/maerkte/screener" }, { label: c ? c.name : (seg[1] ?? "").toUpperCase() }];
    }
    case "einstellungen":
      return [{ label: "Einstellungen" }];
    default:
      return [{ label: "Ratio" }];
  }
}

function Breadcrumbs({ path }: { path: string | null }) {
  const list = crumbs(path);
  return (
    <nav aria-label="Pfad" className="flex min-w-0 items-center gap-1 text-[13.5px]">
      {list.map((c, i) => (
        <Fragment key={i}>
          {i > 0 && <ChevronRight size={14} className="shrink-0 text-ink3" />}
          {c.href ? (
            <Link href={c.href} className="shrink-0 rounded-[6px] px-1 text-ink2 hover:text-ink">
              {c.label}
            </Link>
          ) : (
            <span aria-current="page" className="truncate px-1 font-medium">
              {c.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

function ActiveBreadcrumbs() {
  return <Breadcrumbs path={usePathname()} />;
}

export function SearchTrigger({ className }: { className?: string }) {
  const setPalette = useUI((s) => s.setPalette);
  return (
    <button
      onClick={() => setPalette(true)}
      className={cx("flex h-8 items-center gap-2 rounded-full bg-card2 pl-3 pr-1.5 text-left text-[13px] text-ink2 transition-colors hover:bg-card3 hover:text-ink", className)}
    >
      <Search size={14} strokeWidth={2.1} />
      <span className="flex-1">Aktie, Kennzahl, Lektion …</span>
      <Kbd>⌘K</Kbd>
    </button>
  );
}

export function AskButton({ compact }: { compact?: boolean }) {
  const openAsk = useUI((s) => s.openAsk);
  if (compact) {
    return (
      <button onClick={() => openAsk()} aria-label="Frag Ratio" className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-card2">
        <Sparkles size={18} strokeWidth={1.9} />
      </button>
    );
  }
  return (
    <button onClick={() => openAsk()} className="flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-card px-3 text-[13px] font-medium transition-colors hover:bg-card2">
      <Sparkles size={14} strokeWidth={2} />
      Frag Ratio
    </button>
  );
}

export function Toolbar() {
  const scrolled = useScrolled();
  return (
    <header data-scrolled={scrolled} className="toolbar-edge sticky top-0 z-20 hidden h-14 items-center gap-4 px-8 lg:flex">
      <div className="min-w-0 flex-1">
        <Suspense fallback={<Breadcrumbs path={null} />}>
          <ActiveBreadcrumbs />
        </Suspense>
      </div>
      <SearchTrigger className="w-[280px]" />
      <AskButton />
    </header>
  );
}

// ---------- Mobile: top bar + floating tab bar ----------

export function MobileTopBar() {
  const scrolled = useScrolled();
  return (
    <header data-scrolled={scrolled} className="toolbar-edge sticky top-0 z-30 flex h-12 items-center gap-1 px-4 lg:hidden">
      <Logo />
      <div className="ml-auto flex items-center">
        <AskButton compact />
        <Link href="/einstellungen" aria-label="Einstellungen" className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-card2">
          <Settings size={19} strokeWidth={1.9} />
        </Link>
      </div>
    </header>
  );
}

function TabLinks({ path }: { path: string | null }) {
  return (
    <>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, path);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-medium transition-colors",
              active ? "bg-card3 text-blue" : "text-ink",
            )}
          >
            <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
            {label}
          </Link>
        );
      })}
    </>
  );
}

function ActiveTabLinks() {
  return <TabLinks path={usePathname()} />;
}

export function TabBar() {
  const setPalette = useUI((s) => s.setPalette);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-end gap-2 px-3 pb-[max(env(safe-area-inset-bottom),12px)] lg:hidden">
      <nav aria-label="Tabs" className="glass flex flex-1 rounded-full p-1">
        <Suspense fallback={<TabLinks path={null} />}>
          <ActiveTabLinks />
        </Suspense>
      </nav>
      <button onClick={() => setPalette(true)} aria-label="Suchen" className="glass flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full text-ink">
        <Search size={21} strokeWidth={2} />
      </button>
    </div>
  );
}
