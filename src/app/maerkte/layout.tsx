import { MarketsNav } from "@/components/views/maerkte";
import { PageHeader } from "@/components/ui";

export default function Layout({ children }: LayoutProps<"/maerkte">) {
  return (
    <>
      <PageHeader title="Märkte" sub="Sektoren und Themen entdecken, Aktien filtern und nebeneinanderstellen.">
        <MarketsNav />
      </PageHeader>
      {children}
    </>
  );
}
