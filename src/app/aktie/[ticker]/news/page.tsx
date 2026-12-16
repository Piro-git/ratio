import { Suspense } from "react";
import { ViewSkeleton } from "@/components/views/aktie/header";
import { StockNewsView } from "@/components/views/aktie/news";
import { WithTicker } from "../resolve";

export default function Page({ params }: PageProps<"/aktie/[ticker]/news">) {
  return (
    <Suspense fallback={<ViewSkeleton />}>
      <WithTicker params={params}>{(t) => <StockNewsView ticker={t} />}</WithTicker>
    </Suspense>
  );
}
