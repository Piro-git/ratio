import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getCompany } from "@/lib/data/companies";

/** Awaits the route param inside a Suspense boundary and 404s on unknown tickers. */
export async function WithTicker({ params, children }: { params: Promise<{ ticker: string }>; children: (ticker: string) => ReactNode }) {
  const { ticker } = await params;
  const c = getCompany(ticker);
  if (!c) notFound();
  return <>{children(c.ticker)}</>;
}
