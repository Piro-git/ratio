import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AskRatio } from "@/components/shell/ask";
import { MobileTopBar, Sidebar, TabBar, Toolbar } from "@/components/shell/nav";
import { CommandPalette } from "@/components/shell/palette";
import { Providers, Toast } from "@/components/shell/providers";

export const metadata: Metadata = {
  title: { default: "Ratio", template: "%s · Ratio" },
  description: "Aktien verstehen, vergleichen und einordnen. Prototyp mit Demo-Daten.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de">
      <body className="min-h-screen">
        <Providers>
          <Sidebar />
          <div className="flex min-h-screen flex-col lg:pl-[256px]">
            <MobileTopBar />
            <Toolbar />
            <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pb-10 pt-3 md:px-8 lg:pt-4">{children}</main>
            <footer className="mx-auto w-full max-w-[1200px] px-4 pb-32 pt-6 text-[12px] leading-relaxed text-ink2 md:px-8 lg:pb-10">
              <div className="border-t border-line pt-5">
                <span className="mr-2 font-medium text-ink">Demo-Daten.</span>
                Alle Kurse, Kennzahlen und Meldungen sind illustrativ und nicht aktuell. Ratio erklärt und ordnet ein, ist aber keine Anlageberatung und gibt keine
                Kauf- oder Verkaufsempfehlungen.
              </div>
            </footer>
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
