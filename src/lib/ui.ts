"use client";

import { create } from "zustand";
import { ask, type AskAnswer } from "./ai/ask";
import { FREE_LIMITS, useStore } from "./store";

export interface AskMsg {
  role: "user" | "ratio";
  text?: string;
  answer?: AskAnswer;
}

/** Transient UI state shared by the shell (not persisted). */
interface UI {
  paletteOpen: boolean;
  askOpen: boolean;
  askContext: string | null;
  askMessages: AskMsg[];
  toast: string | null;
  setPalette: (v: boolean) => void;
  openAsk: (seed?: string) => void;
  sendAsk: (text: string) => void;
  closeAsk: () => void;
  setAskContext: (t: string | null) => void;
  showToast: (msg: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUI = create<UI>()((set, get) => ({
  paletteOpen: false,
  askOpen: false,
  askContext: null,
  askMessages: [],
  toast: null,
  setPalette: (paletteOpen) => set({ paletteOpen }),
  openAsk: (seed) => {
    set({ askOpen: true });
    if (seed) get().sendAsk(seed);
  },
  sendAsk: (text) => {
    const t = text.trim();
    const user = useStore.getState();
    if (!t || (user.plan === "free" && user.askCount >= FREE_LIMITS.askPerDay)) return;
    user.countAsk();
    const answer = ask(t, get().askContext ?? undefined);
    set((s) => ({ askMessages: [...s.askMessages, { role: "user", text: t }, { role: "ratio", answer }] }));
  },
  closeAsk: () => set({ askOpen: false }),
  setAskContext: (askContext) => set({ askContext }),
  showToast: (toast) => {
    clearTimeout(toastTimer);
    set({ toast });
    toastTimer = setTimeout(() => set({ toast: null }), 2600);
  },
}));
