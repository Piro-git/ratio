import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonView } from "@/components/views/lernen";
import { getLesson, LESSONS } from "@/lib/data/lessons";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lernen/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: getLesson(slug)?.title ?? "Lektion" };
}

async function Lesson({ params }: { params: PageProps<"/lernen/[slug]">["params"] }) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} />;
}

export default function Page({ params }: PageProps<"/lernen/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-3xl animate-pulse rounded-[18px] bg-card2" />}>
      <Lesson params={params} />
    </Suspense>
  );
}
