import { Suspense } from "react";
import { ViewSkeleton } from "@/components/views/aktie/header";
import { BewertungView } from "@/components/views/aktie/bewertung";
import { WithTicker } from "../resolve";

export default function Page({ params }: PageProps<"/aktie/[ticker]/bewertung">) {
  return (
    <Suspense fallback={<ViewSkeleton />}>
      <WithTicker params={params}>{(t) => <BewertungView ticker={t} />}</WithTicker>
    </Suspense>
  );
}
