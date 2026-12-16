import { Suspense } from "react";
import { ViewSkeleton } from "@/components/views/aktie/header";
import { TheseView } from "@/components/views/aktie/these";
import { WithTicker } from "../resolve";

export default function Page({ params }: PageProps<"/aktie/[ticker]/these">) {
  return (
    <Suspense fallback={<ViewSkeleton />}>
      <WithTicker params={params}>{(t) => <TheseView ticker={t} />}</WithTicker>
    </Suspense>
  );
}
