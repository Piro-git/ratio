"use client";

// User state of the prototype, kept in localStorage. In production this lives in
// the user's account (PRD: Supabase/Postgres) and syncs across devices.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Scenario } from "./engine/metrics";
import type { Kpi, Ratings, Thesis } from "./insights";
import type { SectorId } from "./data/specs";

export type Plan = "free" | "plus";
export type Mode = "einsteiger" | "profi";
export type ThemePref = "system" | "light" | "dark";

export interface Position {
  ticker: string;
  shares: number;
  cost: number; // average buy price
}

export interface Valuation {
  eps: number;
  pe: number;
}

export const FREE_LIMITS = { watchlist: 5, compare: 2, askPerDay: 3 };

interface State {
  watchlist: string[];
  positions: Position[];
  followedSectors: SectorId[];
  plan: Plan;
  mode: Mode;
  theme: ThemePref;
  theses: Record<string, Thesis>;
  ratings: Record<string, Ratings>;
  valuations: Record<string, Valuation>;
  scenarios: Record<string, Scenario[]>;
  lessons: Record<string, { done: boolean; quiz?: boolean }>;
  compare: string[];
  disclaimerSeen: boolean;
  askCount: number;
  notifications: { earnings: boolean; news: boolean; price: boolean; weekly: boolean };
  readNews: string[];
}

interface Actions {
  toggleWatch: (t: string) => { ok: boolean; reason?: "limit" };
  setPosition: (p: Position) => void;
  removePosition: (t: string) => void;
  toggleSector: (s: SectorId) => void;
  setPlan: (p: Plan) => void;
  setMode: (m: Mode) => void;
  setTheme: (t: ThemePref) => void;
  setThesis: (t: string, th: Thesis) => void;
  setKpi: (t: string, kpi: Kpi) => void;
  setRatings: (t: string, r: Ratings) => void;
  setValuation: (t: string, v: Valuation | null) => void;
  setScenarios: (t: string, s: Scenario[] | null) => void;
  completeLesson: (slug: string, quiz: boolean) => void;
  setCompare: (tickers: string[]) => void;
  seeDisclaimer: () => void;
  countAsk: () => void;
  setNotification: (k: keyof State["notifications"], v: boolean) => void;
  markRead: (id: string) => void;
  reset: () => void;
}

const initial: State = {
  watchlist: ["GOOGL", "MSFT", "AMZN", "NVDA"],
  positions: [
    { ticker: "GOOGL", shares: 20, cost: 168.4 },
    { ticker: "MSFT", shares: 8, cost: 402.1 },
    { ticker: "NVDA", shares: 35, cost: 118.5 },
    { ticker: "V", shares: 6, cost: 289 },
    { ticker: "AMZN", shares: 12, cost: 191.2 },
  ],
  followedSectors: ["halbleiter", "software"],
  plan: "free",
  mode: "einsteiger",
  theme: "system",
  theses: {},
  ratings: {},
  valuations: {},
  scenarios: {},
  lessons: { "eps-rueckkaeufe": { done: true, quiz: true }, "ebit-ebitda": { done: true, quiz: false } },
  compare: ["GOOGL", "MSFT"],
  disclaimerSeen: false,
  askCount: 0,
  notifications: { earnings: true, news: true, price: false, weekly: true },
  readNews: [],
};

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      toggleWatch: (t) => {
        const { watchlist, plan } = get();
        if (watchlist.includes(t)) {
          set({ watchlist: watchlist.filter((x) => x !== t) });
          return { ok: true };
        }
        if (plan === "free" && watchlist.length >= FREE_LIMITS.watchlist) return { ok: false, reason: "limit" };
        set({ watchlist: [...watchlist, t] });
        return { ok: true };
      },
      setPosition: (p) =>
        set((s) => ({
          positions: s.positions.some((x) => x.ticker === p.ticker)
            ? s.positions.map((x) => (x.ticker === p.ticker ? p : x))
            : [...s.positions, p],
        })),
      removePosition: (t) => set((s) => ({ positions: s.positions.filter((x) => x.ticker !== t) })),
      toggleSector: (sec) =>
        set((s) => ({
          followedSectors: s.followedSectors.includes(sec)
            ? s.followedSectors.filter((x) => x !== sec)
            : [...s.followedSectors, sec],
        })),
      setPlan: (plan) =>
        set((s) => ({
          plan,
          compare: plan === "free" ? s.compare.slice(0, FREE_LIMITS.compare) : s.compare,
        })),
      setMode: (mode) => set({ mode }),
      setTheme: (theme) => set({ theme }),
      setThesis: (t, th) => set((s) => ({ theses: { ...s.theses, [t]: th } })),
      setKpi: (t, kpi) =>
        set((s) => {
          const th = s.theses[t];
          if (!th) return {};
          return { theses: { ...s.theses, [t]: { ...th, kpis: th.kpis.map((k) => (k.id === kpi.id ? kpi : k)) } } };
        }),
      setRatings: (t, r) => set((s) => ({ ratings: { ...s.ratings, [t]: r } })),
      setValuation: (t, v) =>
        set((s) => {
          const next = { ...s.valuations };
          if (v) next[t] = v;
          else delete next[t];
          return { valuations: next };
        }),
      setScenarios: (t, sc) =>
        set((s) => {
          const next = { ...s.scenarios };
          if (sc) next[t] = sc;
          else delete next[t];
          return { scenarios: next };
        }),
      completeLesson: (slug, quiz) =>
        set((s) => ({ lessons: { ...s.lessons, [slug]: { done: true, quiz: quiz || s.lessons[slug]?.quiz } } })),
      setCompare: (compare) => set({ compare }),
      seeDisclaimer: () => set({ disclaimerSeen: true }),
      countAsk: () => set((s) => ({ askCount: s.askCount + 1 })),
      setNotification: (k, v) => set((s) => ({ notifications: { ...s.notifications, [k]: v } })),
      markRead: (id) => set((s) => (s.readNews.includes(id) ? {} : { readNews: [...s.readNews, id] })),
      reset: () => set({ ...initial }),
    }),
    {
      name: "ratio-state-v1",
      skipHydration: true,
      version: 1,
      // The Frag-Ratio counter is per session in the prototype.
      partialize: (s) => {
        const { askCount, ...rest } = s;
        void askCount;
        return rest;
      },
    },
  ),
);
