"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import {
  Briefcase, CircleUser, Columns3, Compass, GraduationCap, House, Newspaper, Search, Sparkles,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { cx, PlusBadge } from "../ui";

export const NAV = [
  { href: "/", label: "Heute", icon: House },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/entdecken", label: "Entdecken", icon: Compass },
  { href: "/vergleich", label: "Vergleich", icon: Columns3 },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/lernen", label: "Lernen", icon: GraduationCap },
] as const;

const TABS = ["/", "/portfolio", "/entdecken", "/news", "/lernen"];

function isActive(href: string, path: string | null) {
  if (!path) return false;
  return href === "/" ? path === "/" : path.startsWith(href);
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Ratio, zur Startseite">
      <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#0a84ff] to-[#5e5ce6] text-[15px] font-bold text-white">
        R
      </span>
      <span className="text-[19px] font-bold tracking-tight">Ratio</span>
    </Link>
  );
}

function SideLinks({ path }: { path: string | null }) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Hauptnavigation">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, path);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "flex items-center gap-3 rounded-[10px] px-3 py-2 text-[15px] font-medium transition-colors",
              active ? "bg-blue/10 text-blue" : "text-ink hover:bg-card2",
            )}
          >
            <Icon size={19} strokeWidth={active ? 2.3 : 1.9} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveSideLinks() {
  return <SideLinks path={usePathname()} />;
}

export function Sidebar() {
  const plan = useStore((s) => s.plan);
  const setPalette = useUI((s) => s.setPalette);
  const openAsk = useUI((s) => s.openAsk);
  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-line bg-card/60 px-4 py-5 lg:flex">
      <div className="px-2">
        <Logo />
      </div>
      <button
        onClick={() => setPalette(true)}
        className="mt-5 flex items-center gap-2 rounded-[10px] bg-card2 px-3 py-2 text-left text-[14px] text-ink2 hover:text-ink"
      >
        <Search size={16} />
        <span className="flex-1">Suchen</span>
        <kbd className="rounded bg-card3 px-1.5 text-[11px] font-medium">⌘K</kbd>
      </button>
      <div className="mt-4">
        <Suspense fallback={<SideLinks path={null} />}>
          <ActiveSideLinks />
        </Suspense>
      </div>
      <button
        onClick={() => openAsk()}
        className="mt-4 flex items-center gap-2 rounded-[12px] bg-gradient-to-r from-[#0a84ff]/12 to-[#5e5ce6]/12 px-3 py-2.5 text-left text-[15px] font-medium text-ink hover:from-[#0a84ff]/18 hover:to-[#5e5ce6]/18"
      >
        <Sparkles size={18} className="text-[#5e5ce6]" />
        Frag Ratio
      </button>
      <div className="mt-auto">
        <Link href="/profil" className="flex items-center gap-3 rounded-[12px] px-2 py-2 hover:bg-card2">
          <CircleUser size={30} strokeWidth={1.4} className="text-ink2" />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-semibold">Mein Profil</span>
            <span className="flex items-center gap-1.5 text-[12px] text-ink2">
              {plan === "plus" ? <PlusBadge /> : "Free-Plan"}
            </span>
          </span>
        </Link>
      </div>
    </aside>
  );
}

function TabLinks({ path }: { path: string | null }) {
  return (
    <>
      {NAV.filter((n) => TABS.includes(n.href)).map(({ href, label, icon: Icon }) => {
        const active = isActive(href, path);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cx("flex flex-1 flex-col items-center gap-0.5 pt-1.5 text-[10px] font-medium", active ? "text-blue" : "text-ink3")}>
            <Icon size={23} strokeWidth={active ? 2.2 : 1.8} />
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
  return (
    <nav aria-label="Tabs" className="glass fixed inset-x-0 bottom-0 z-40 flex border-t border-line pb-[max(env(safe-area-inset-bottom),6px)] lg:hidden">
      <Suspense fallback={<TabLinks path={null} />}>
        <ActiveTabLinks />
      </Suspense>
    </nav>
  );
}

export function MobileTopBar() {
  const setPalette = useUI((s) => s.setPalette);
  const openAsk = useUI((s) => s.openAsk);
  return (
    <header className="glass sticky top-0 z-30 flex items-center gap-1 border-b border-line px-4 py-2.5 lg:hidden">
      <Logo />
      <div className="ml-auto flex items-center gap-1">
        <button onClick={() => setPalette(true)} aria-label="Suchen" className="rounded-full p-2 text-ink hover:bg-card2">
          <Search size={21} />
        </button>
        <button onClick={() => openAsk()} aria-label="Frag Ratio" className="rounded-full p-2 text-[#5e5ce6] hover:bg-card2">
          <Sparkles size={21} />
        </button>
        <Link href="/vergleich" aria-label="Vergleich" className="rounded-full p-2 text-ink hover:bg-card2">
          <Columns3 size={21} />
        </Link>
        <Link href="/profil" aria-label="Profil" className="rounded-full p-2 text-ink hover:bg-card2">
          <CircleUser size={22} />
        </Link>
      </div>
    </header>
  );
}
