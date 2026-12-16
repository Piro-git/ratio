"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ShieldCheck, Sparkles } from "lucide-react";
import { ASK_SUGGESTIONS } from "@/lib/ai/ask";
import { getCompany } from "@/lib/data/companies";
import { FREE_LIMITS, useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { cx, Sheet, UpgradeHint } from "../ui";

export function AskRatio() {
  const open = useUI((s) => s.askOpen);
  const close = useUI((s) => s.closeAsk);
  const ctx = useUI((s) => s.askContext);
  const msgs = useUI((s) => s.askMessages);
  const sendAsk = useUI((s) => s.sendAsk);
  const plan = useStore((s) => s.plan);
  const askCount = useStore((s) => s.askCount);
  const [q, setQ] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const company = ctx ? getCompany(ctx) : undefined;
  const limited = plan === "free" && askCount >= FREE_LIMITS.askPerDay;

  const send = (text: string) => {
    sendAsk(text);
    setQ("");
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);

  const suggestions = company
    ? [`Wie steht ${company.name} da?`, `Was ist das KGV von ${company.name}?`, `Was gibt es Neues bei ${company.name}?`]
    : ASK_SUGGESTIONS;

  return (
    <Sheet open={open} onClose={close} title="Frag Ratio" wide>
      <div className="-mt-2 mb-4 flex items-center gap-2 text-[13px] text-ink2">
        <ShieldCheck size={15} />
        Erklärt und ordnet ein, gibt keine Kauf- oder Verkaufsempfehlungen.
        {company && <span className="ml-auto rounded-full bg-card2 px-2 py-0.5 font-medium text-ink">Kontext: {company.ticker}</span>}
      </div>

      <div className="space-y-4">
        {msgs.length === 0 && (
          <div className="rounded-2xl bg-card2 p-4">
            <div className="flex items-center gap-2 text-[15px] font-semibold">
              <Sparkles size={17} className="text-[#5e5ce6]" />
              Was möchtest du verstehen?
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full bg-card px-3 py-1.5 text-[14px] shadow-[var(--shadow)] hover:bg-card3">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[80%] rounded-[18px] rounded-br-md bg-blue px-4 py-2.5 text-[15px] text-white">{m.text}</p>
            </div>
          ) : (
            <div key={i} className={cx("rounded-[18px] rounded-bl-md bg-card2 px-4 py-3", m.answer?.refused && "border border-orange/30")}>
              <div className="space-y-2 text-[15px] leading-relaxed">
                {m.answer!.text.map((t, k) => (
                  <p key={k}>{t}</p>
                ))}
              </div>
              {!!m.answer!.links?.length && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.answer!.links.map((l) => (
                    <Link key={l.href} href={l.href} onClick={close} className="rounded-full bg-card px-3 py-1 text-[13px] font-medium text-blue">
                      {l.label} →
                    </Link>
                  ))}
                </div>
              )}
              {!!m.answer!.sources.length && (
                <p className="mt-3 text-[12px] text-ink3">Quellen: {m.answer!.sources.join(" · ")}</p>
              )}
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>

      <div className="sticky bottom-0 -mx-6 -mb-6 mt-5 border-t border-line bg-card px-6 py-4">
        {limited ? (
          <UpgradeHint text={`Im Free-Plan sind ${FREE_LIMITS.askPerDay} Fragen pro Tag enthalten.`} compact />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(q);
            }}
            className="flex items-center gap-2 rounded-full bg-card2 py-1.5 pl-4 pr-1.5"
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Frage stellen …"
              aria-label="Frage"
              className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink3"
            />
            <button type="submit" disabled={!q.trim()} aria-label="Senden" className="flex h-8 w-8 items-center justify-center rounded-full bg-blue text-white disabled:opacity-30">
              <ArrowUp size={18} />
            </button>
          </form>
        )}
        {plan === "free" && !limited && (
          <p className="mt-2 text-center text-[12px] text-ink3">
            Noch {FREE_LIMITS.askPerDay - askCount} von {FREE_LIMITS.askPerDay} Fragen heute (Free)
          </p>
        )}
      </div>
    </Sheet>
  );
}
