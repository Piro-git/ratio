"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";

/** Rehydrates the persisted store after mount (avoids hydration mismatches) and applies the theme. */
export function Providers({ children }: { children: ReactNode }) {
  const theme = useStore((s) => s.theme);

  useEffect(() => {
    void useStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    if (theme === "system") el.removeAttribute("data-theme");
    else el.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        useUI.getState().setPalette(!useUI.getState().paletteOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return <>{children}</>;
}

const subscribe = (cb: () => void) => useStore.persist.onFinishHydration(cb);

/** True once the persisted user state has been loaded. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => useStore.persist.hasHydrated(),
    () => false,
  );
}

export function Toast() {
  const toast = useUI((s) => s.toast);
  if (!toast) return null;
  return (
    <div role="status" className="sheet-in fixed inset-x-0 bottom-24 z-[60] mx-auto w-fit max-w-[90vw] rounded-full bg-ink px-4 py-2.5 text-[14px] font-medium text-bg shadow-xl md:bottom-8">
      {toast}
    </div>
  );
}
