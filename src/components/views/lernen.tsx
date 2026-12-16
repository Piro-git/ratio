"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleCheck, Clock, Lightbulb, TriangleAlert } from "lucide-react";
import { GLOSSARY } from "@/lib/data/glossary";
import { FIVE_QUESTIONS, LESSONS, type Lesson } from "@/lib/data/lessons";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Simulator } from "../simulators";
import { Button, Card, cx, InfoButton, PageHeader, PlusBadge, SectionTitle, Segmented, UpgradeHint } from "../ui";

export function LernenView() {
  const progress = useStore((s) => s.lessons);
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const done = LESSONS.filter((l) => progress[l.slug]?.done).length;
  const next = LESSONS.find((l) => !progress[l.slug]?.done);

  return (
    <>
      <PageHeader
        title="Lernen"
        sub="Aktien verstehen in 9 Schritten. Jede Lektion dauert ein paar Minuten und hat einen Simulator zum Ausprobieren."
        action={<Segmented options={[{ value: "einsteiger", label: "Einsteiger" }, { value: "profi", label: "Profi" }]} value={mode} onChange={setMode} label="Modus" />}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center gap-4">
            <ProgressRing value={done / LESSONS.length} />
            <div>
              <p className="text-[20px] font-semibold">{done} von {LESSONS.length} Lektionen</p>
              {next ? (
                <Link href={`/lernen/${next.slug}`} className="text-[15px] font-medium text-blue">Weiter mit „{next.title}“ →</Link>
              ) : (
                <p className="text-[15px] text-green">Lernpfad abgeschlossen. Stark!</p>
              )}
            </div>
          </div>
          <ol className="relative">
            {LESSONS.map((l, i) => {
              const st = progress[l.slug];
              const isNext = next?.slug === l.slug;
              return (
                <li key={l.slug} className="relative flex gap-4 pb-1">
                  {i < LESSONS.length - 1 && <span className={cx("absolute left-[17px] top-10 h-[calc(100%-28px)] w-[2px]", st?.done ? "bg-blue" : "bg-card3")} />}
                  <span className={cx("relative z-10 mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[14px] font-bold", st?.done ? "bg-blue text-white" : isNext ? "bg-blue/12 text-blue ring-2 ring-blue" : "bg-card2 text-ink2")}>
                    {st?.done ? <Check size={18} strokeWidth={3} /> : l.step}
                  </span>
                  <Link href={`/lernen/${l.slug}`} className={cx("flex-1 rounded-2xl px-3 py-2.5 transition-colors hover:bg-card2", isNext && "bg-blue/[0.06]")}>
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[16px] font-semibold">{l.title}</span>
                      {l.plus && <PlusBadge />}
                      {st?.quiz && <span className="text-[12px] font-medium text-green">Quiz ✓</span>}
                    </span>
                    <span className="mt-0.5 block text-[14px] text-ink2">{l.summary}</span>
                    <span className="mt-1 flex items-center gap-1 text-[12px] text-ink3"><Clock size={12} /> {l.minutes} Min. · {l.question}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </Card>

        <div className="space-y-5">
          <Card className="bg-gradient-to-br from-[#0a84ff]/[0.07] to-[#5e5ce6]/[0.09]">
            <SectionTitle title="Die fünf Fragen" />
            <p className="-mt-1 mb-4 text-[14px] text-ink2">Jede Aktienanalyse in Ratio beantwortet diese fünf Fragen. Die Lektionen erklären, mit welchen Kennzahlen.</p>
            <ol className="space-y-3">
              {FIVE_QUESTIONS.map((q, i) => (
                <li key={q.id} className="flex gap-3">
                  <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-card text-[12px] font-bold text-[#5e5ce6]">{i + 1}</span>
                  <span>
                    <span className="block text-[15px] font-semibold">{q.q}</span>
                    <span className="text-[13px] text-ink2">{q.metric}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>

          <Card>
            <SectionTitle title="Glossar" />
            <p className="-mt-1 mb-3 text-[14px] text-ink2">Jede Zahl in Ratio hat ein Info-Symbol. Hier sind alle Begriffe gesammelt.</p>
            <ul className="divide-y divide-line">
              {Object.entries(GLOSSARY).map(([k, g]) => (
                <li key={k} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium">{g.name}</span>
                    {mode === "profi" && g.formula && <span className="block truncate font-mono text-[12px] text-ink2">{g.formula}</span>}
                  </span>
                  <InfoButton k={k} className="shrink-0 p-1" />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

function ProgressRing({ value, size = 64 }: { value: number; size?: number }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90" aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--card2)" strokeWidth={8} fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--blue)" strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
    </svg>
  );
}

export function LessonView({ lesson }: { lesson: Lesson }) {
  const plan = useStore((s) => s.plan);
  const mode = useStore((s) => s.mode);
  const progress = useStore((s) => s.lessons[lesson.slug]);
  const complete = useStore((s) => s.completeLesson);
  const toast = useUI((s) => s.showToast);
  const [choice, setChoice] = useState<number | null>(null);
  const idx = LESSONS.findIndex((l) => l.slug === lesson.slug);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const locked = lesson.plus && plan === "free";
  const answered = choice != null;
  const correct = choice === lesson.quiz.correct;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/lernen" className="mb-4 inline-flex items-center gap-1 text-[15px] text-blue">
        <ArrowLeft size={16} /> Lernpfad
      </Link>
      <p className="text-[13px] font-semibold uppercase tracking-wide text-ink2">
        Schritt {lesson.step} von {LESSONS.length} · {lesson.minutes} Min. · {lesson.question}
      </p>
      <h1 className="mt-1 flex flex-wrap items-center gap-3 text-[34px] font-bold leading-tight md:text-[40px]">
        {lesson.title}
        {lesson.plus && <PlusBadge />}
      </h1>
      <p className="mt-2 text-[19px] leading-relaxed text-ink2">{lesson.summary}</p>

      <div className="mt-6 space-y-4 text-[17px] leading-relaxed">
        {lesson.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-[20px] bg-ink p-5 text-bg">
          <p className="text-[12px] font-semibold uppercase tracking-wide opacity-60">Formel</p>
          <p className="mt-2 font-mono text-[15px] leading-relaxed">{lesson.formula}</p>
        </div>
        <div className="rounded-[20px] bg-blue/[0.08] p-5">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-blue"><Lightbulb size={14} /> Beispiel</p>
          <p className="mt-2 text-[15px] leading-relaxed">{lesson.example}</p>
        </div>
      </div>

      <Card className="mt-6">
        <SectionTitle title="Ausprobieren" />
        {locked ? (
          <UpgradeHint text="Der Simulator dieser Lektion ist Teil von Ratio Plus." />
        ) : (
          <Simulator id={lesson.simulator} />
        )}
      </Card>

      <div className="mt-6 rounded-[20px] bg-orange/[0.08] p-5">
        <p className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-orange"><TriangleAlert size={15} /> Worauf du achten solltest</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-relaxed">
          {lesson.watch.map((w) => (
            <li key={w}>{w}</li>
          ))}
          {mode === "profi" && <li>Profi-Tipp: Prüfe die Kennzahl immer über mindestens fünf Jahre und im Vergleich zu zwei direkten Konkurrenten.</li>}
        </ul>
      </div>

      <Card className="mt-6">
        <SectionTitle title="Kurzes Quiz" />
        <p className="text-[17px] font-medium">{lesson.quiz.q}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {lesson.quiz.options.map((o, i) => {
            const isRight = i === lesson.quiz.correct;
            return (
              <button
                key={o}
                disabled={answered}
                onClick={() => {
                  setChoice(i);
                  if (i === lesson.quiz.correct) complete(lesson.slug, true);
                }}
                className={cx(
                  "rounded-2xl border px-4 py-3 text-left text-[15px] font-medium transition-colors",
                  !answered && "border-line hover:border-blue hover:bg-blue/5",
                  answered && isRight && "border-green bg-green/10",
                  answered && choice === i && !isRight && "border-red bg-red/10",
                  answered && choice !== i && !isRight && "border-line opacity-50",
                )}
              >
                {o}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className={cx("mt-4 rounded-2xl px-4 py-3 text-[15px]", correct ? "bg-green/10" : "bg-card2")}>
            <b>{correct ? "Richtig. " : "Nicht ganz. "}</b>
            {lesson.quiz.explain}
            {!correct && (
              <button onClick={() => setChoice(null)} className="ml-2 font-medium text-blue">Nochmal</button>
            )}
          </div>
        )}
      </Card>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        {prev ? (
          <Link href={`/lernen/${prev.slug}`} className="flex items-center gap-1 text-[15px] text-blue"><ArrowLeft size={16} /> {prev.title}</Link>
        ) : <span />}
        <div className="flex items-center gap-3">
          {progress?.done ? (
            <span className="flex items-center gap-1.5 text-[15px] font-medium text-green"><CircleCheck size={18} /> Abgeschlossen</span>
          ) : (
            <Button variant="secondary" onClick={() => { complete(lesson.slug, false); toast("Lektion abgeschlossen"); }}>Als gelesen markieren</Button>
          )}
          {next && (
            <Button href={`/lernen/${next.slug}`}>
              Nächste Lektion <ArrowRight size={16} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
