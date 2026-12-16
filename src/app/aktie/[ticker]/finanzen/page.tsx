import { Suspense } from "react";
import { ViewSkeleton } from "@/components/views/aktie/header";
import { FinanzenView } from "@/components/views/aktie/finanzen";
import { WithTicker } from "../resolve";

export default function Page({ params }: PageProps<"/aktie/[ticker]/finanzen">) {
  return (
    <Suspense fallback={<ViewSkeleton />}>
      <WithTicker params={params}>{(t) => <FinanzenView ticker={t} />}</WithTicker>
    </Suspense>
  );
}
