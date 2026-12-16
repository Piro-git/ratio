import type { Metadata } from "next";
import { Suspense } from "react";
import { HeaderSkeleton, StockHeader } from "@/components/views/aktie/header";
import { getCompany, getTickers } from "@/lib/data/companies";
import { WithTicker } from "./resolve";

export function generateStaticParams() {
  return getTickers().map((ticker) => ({ ticker }));
}

export async function generateMetadata({ params }: LayoutProps<"/aktie/[ticker]">): Promise<Metadata> {
  const { ticker } = await params;
  const c = getCompany(ticker);
  return { title: c ? `${c.name} (${c.ticker})` : "Aktie" };
}

export default function Layout({ children, params }: LayoutProps<"/aktie/[ticker]">) {
  return (
    <>
      <Suspense fallback={<HeaderSkeleton />}>
        <WithTicker params={params}>{(t) => <StockHeader ticker={t} />}</WithTicker>
      </Suspense>
      {children}
    </>
  );
}
