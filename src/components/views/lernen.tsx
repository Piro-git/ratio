"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleCheck, Clock, Lightbulb, TriangleAlert } from "lucide-react";
import { GLOSSARY } from "@/lib/data/glossary";
import { FIVE_QUESTIONS, LESSONS, type Lesson } from "@/lib/data/lessons";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Simulator } from "../simulators";
import { Button, Card, cx, InfoButton, PageHeader, PlusBadge, Segmented, UpgradeHint } from "../ui";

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

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center gap-4 border-b border-line pb-5">
            <ProgressRing value={done / LESSONS.length} />
            <div>
              <p className="text-[17px] font-semibold">{done} von {LESSONS.length} Lektionen abgeschlossen</p>
              {next ? (
                <Link href={`/lernen/${next.slug}`} className="text-[14px] font-medium text-blue hover:underline">Weiter mit „{next.title}“</Link>
              ) : (
                <p className="text-[14px] text-green">Lernpfad abgeschlossen.</p>
              )}
            </div>
          </div>
          <ol className="relative">
            {LESSONS.map((l, i) => {
              const st = progress[l.slug];
              const isNext = next?.slug === l.slug;
              return (
                <li key={l.slug} className="relative flex gap-4 pb-1">
                  {i < LESSONS.length - 1 && <span className={cx("absolute left-[15px] top-10 h-[calc(100%-28px)] w-px", st?.done ? "bg-blue" : "bg-line-strong")} />}
                  <span className={cx("num relative z-10 mt-2.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold", st?.done ? "bg-blue text-white" : isNext ? "bg-card text-blue ring-[1.5px] ring-blue" : "bg-card text-ink2 ring-1 ring-line-strong")}>
                    {st?.done ? <Check size={15} strokeWidth={3} /> : l.step}
                  </span>
                  <Link href={`/lernen/${l.slug}`} className={cx("flex-1 rounded-[14px] px-3 py-2.5 transition-colors hover:bg-card2", isNext && "bg-card2")}>
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold">{l.title}</span>
                      {l.plus && <PlusBadge />}
                      {st?.quiz && <span className="text-[12px] font-medium text-green">Quiz bestanden</span>}
                    </span>
                    <span className="mt-0.5 block text-[13.5px] text-ink2">{l.summary}</span>
                    <span className="mt-1 flex items-center gap-1 text-[12px] text-ink2"><Clock size={12} /> {l.minutes} Min. · {l.question}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </Card>

        <div className="space-y-5">
          <Card title="Die fünf Fragen">
            <p className="mb-4 text-[13.5px] text-ink2">Jede Aktienanalyse in Ratio beantwortet diese fünf Fragen. Die Lektionen erklären, mit welchen Kennzahlen.</p>
            <ol className="space-y-3">
              {FIVE_QUESTIONS.map((q, i) => (
                <li key={q.id} className="flex gap-3">
                  <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line-strong text-[12px] font-semibold text-ink2">{i + 1}</span>
                  <span>
                    <span className="block text-[14.5px] font-semibold">{q.q}</span>
                    <span className="text-[13px] text-ink2">{q.metric}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>

          <Card title="Glossar" sub="Jede Zahl in Ratio hat ein Info-Symbol. Hier sind alle Begriffe.">
            <ul className="divide-y divide-line">
              {Object.entries(GLOSSARY).map(([k, g]) => (
                <li key={k} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-medium">{g.name}</span>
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

function ProgressRing({ value, size = 52 }: { value: number; size?: number }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90" aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--card2)" strokeWidth={6} fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--blue)" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} />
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
      <Link href="/lernen" className="mb-5 inline-flex items-center gap-1 text-[14px] font-medium text-blue hover:underline">
        <ArrowLeft size={16} /> Lernpfad
      </Link>
      <p className="text-[13px] font-medium text-ink2">
        Schritt {lesson.step} von {LESSONS.length} · {lesson.minutes} Min. · {lesson.question}
      </p>
      <h1 className="mt-1 flex flex-wrap items-center gap-3 text-[30px] font-bold leading-tight md:text-[36px]">
        {lesson.title}
        {lesson.plus && <PlusBadge />}
      </h1>
      <p className="mt-2 text-[18px] leading-relaxed text-ink2">{lesson.summary}</p>

      <div className="mt-7 space-y-4 text-[16.5px] leading-[1.6]">
        {lesson.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <p className="text-[12px] font-medium text-ink2">Formel</p>
          <p className="mt-2 font-mono text-[14px] leading-relaxed">{lesson.formula}</p>
        </div>
        <div className="rounded-[18px] bg-card2 p-5">
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink2"><Lightbulb size={13} /> Beispiel aus deinen Notizen</p>
          <p className="mt-2 text-[14.5px] leading-relaxed">{lesson.example}</p>
        </div>
      </div>

      <Card className="mt-6" title="Ausprobieren" sub="Verschieb die Regler und sieh, wie sich das Ergebnis ändert.">
        {locked ? (
          <UpgradeHint text="Der Simulator dieser Lektion ist Teil von Ratio Plus." />
        ) : (
          <Simulator id={lesson.simulator} />
        )}
      </Card>

      <div className="card mt-6 p-5">
        <p className="flex items-center gap-1.5 text-[15px] font-semibold"><TriangleAlert size={15} className="text-orange" /> Worauf du achten solltest</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[14.5px] leading-relaxed marker:text-ink3">
          {lesson.watch.map((w) => (
            <li key={w}>{w}</li>
          ))}
          {mode === "profi" && <li>Profi-Tipp: Prüfe die Kennzahl immer über mindestens fünf Jahre und im Vergleich zu zwei direkten Konkurrenten.</li>}
        </ul>
      </div>

      <Card className="mt-6" title="Kurzes Quiz">
        <p className="text-[16px] font-medium">{lesson.quiz.q}</p>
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
                  "rounded-[14px] border px-4 py-3 text-left text-[14.5px] font-medium transition-colors",
                  !answered && "border-line-strong hover:border-blue hover:bg-card2",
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
          <div className={cx("fade-in mt-4 rounded-[14px] px-4 py-3 text-[14.5px] leading-relaxed", correct ? "bg-green/10" : "bg-card2")}>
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
          <Link href={`/lernen/${prev.slug}`} className="flex items-center gap-1 text-[14px] font-medium text-blue hover:underline"><ArrowLeft size={15} /> {prev.title}</Link>
        ) : <span />}
        <div className="flex items-center gap-3">
          {progress?.done ? (
            <span className="flex items-center gap-1.5 text-[14px] font-medium text-green"><CircleCheck size={17} /> Abgeschlossen</span>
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
