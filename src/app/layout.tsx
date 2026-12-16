import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AskRatio } from "@/components/shell/ask";
import { MobileTopBar, Sidebar, TabBar } from "@/components/shell/nav";
import { CommandPalette } from "@/components/shell/palette";
import { Providers, Toast } from "@/components/shell/providers";

export const metadata: Metadata = {
  title: { default: "Ratio", template: "%s · Ratio" },
  description: "Aktien verstehen, vergleichen und einordnen. Prototyp mit Demo-Daten.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de">
      <body className="min-h-screen">
        <Providers>
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <MobileTopBar />
              <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-28 pt-6 md:px-8 lg:pb-12 lg:pt-10">{children}</main>
              <footer className="mx-auto w-full max-w-[1180px] px-4 pb-28 text-[12px] leading-relaxed text-ink3 md:px-8 lg:pb-8">
                <span className="mr-2 rounded bg-orange/12 px-1.5 py-0.5 font-semibold text-orange">Demo-Daten</span>
                Prototyp. Alle Kurse, Kennzahlen und Meldungen sind illustrativ und nicht aktuell. Ratio erklärt und ordnet ein,
                ist aber keine Anlageberatung und gibt keine Kauf- oder Verkaufsempfehlungen.
              </footer>
            </div>
          </div>
          <TabBar />
          <CommandPalette />
          <AskRatio />
          <Toast />
        </Providers>
      </body>
    </html>
  );
}
