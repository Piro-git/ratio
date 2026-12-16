import { Suspense } from "react";
import { ViewSkeleton } from "@/components/views/aktie/header";
import { OverviewView } from "@/components/views/aktie/overview";
import { WithTicker } from "./resolve";

export default function Page({ params }: PageProps<"/aktie/[ticker]">) {
  return (
    <Suspense fallback={<ViewSkeleton />}>
      <WithTicker params={params}>{(t) => <OverviewView ticker={t} />}</WithTicker>
    </Suspense>
  );
}
