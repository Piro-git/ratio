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

  const footer = (
    <>
      {limited ? (
        <UpgradeHint text={`Im Free-Plan sind ${FREE_LIMITS.askPerDay} Fragen pro Tag enthalten.`} compact />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) send(q);
          }}
          className="flex items-center gap-2 rounded-full border border-line-strong bg-card py-1 pl-4 pr-1 focus-within:border-blue"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={company ? `Frage zu ${company.name}` : "Frage stellen"}
            aria-label="Frage"
            className="h-9 flex-1 bg-transparent text-[16px] outline-none placeholder:text-ink2"
          />
          <button type="submit" disabled={!q.trim()} aria-label="Senden" className="flex h-8 w-8 items-center justify-center rounded-full bg-blue text-white transition-opacity disabled:opacity-30">
            <ArrowUp size={17} strokeWidth={2.4} />
          </button>
        </form>
      )}
      <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[12px] text-ink2">
        <ShieldCheck size={13} />
        Erklärt und ordnet ein, keine Kauf- oder Verkaufsempfehlungen.
        {plan === "free" && !limited && ` Noch ${FREE_LIMITS.askPerDay - askCount} von ${FREE_LIMITS.askPerDay} Fragen heute.`}
      </p>
    </>
  );

  return (
    <Sheet open={open} onClose={close} title="Frag Ratio" wide footer={footer}>
      {company && (
        <p className="-mt-1 mb-4 text-[13px] text-ink2">
          Kontext: <span className="ticker text-ink">{company.ticker}</span> · {company.name}
        </p>
      )}
      <div className="space-y-5">
        {msgs.length === 0 && (
          <div className="py-2">
            <p className="flex items-center gap-2 text-[15px] font-semibold">
              <Sparkles size={16} className="text-ink2" />
              Was möchtest du verstehen?
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full border border-line-strong bg-card px-3 py-1.5 text-[13.5px] transition-colors hover:bg-card2">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[80%] rounded-[20px] rounded-br-[6px] bg-blue px-4 py-2 text-[15px] text-white">{m.text}</p>
            </div>
          ) : (
            <div key={i} className={cx("max-w-[92%]", m.answer?.refused && "rounded-[16px] border border-orange/40 px-4 py-3")}>
              <div className="space-y-2 text-[15px] leading-relaxed">
                {m.answer!.text.map((t, k) => (
                  <p key={k}>{t}</p>
                ))}
              </div>
              {!!m.answer!.links?.length && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.answer!.links.map((l) => (
                    <Link key={l.href} href={l.href} onClick={close} className="rounded-full bg-card2 px-3 py-1 text-[13px] font-medium text-blue transition-colors hover:bg-card3">
                      {l.label}
                    </Link>
                  ))}
                </div>
              )}
              {!!m.answer!.sources.length && <p className="mt-2.5 text-[12px] text-ink2">Quellen: {m.answer!.sources.join(" · ")}</p>}
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>
    </Sheet>
  );
}
