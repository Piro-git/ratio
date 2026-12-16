"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";

/** Rehydrates the persisted store after mount (avoids hydration mismatches) and wires ⌘K. */
export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    void useStore.persist.rehydrate();
  }, []);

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
    <div role="status" className="glass-strong sheet-in fixed inset-x-0 bottom-[96px] z-[60] mx-auto w-fit max-w-[90vw] rounded-full px-4 py-2.5 text-[14px] font-medium lg:bottom-8">
      {toast}
    </div>
  );
}
