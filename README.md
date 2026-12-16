<img src="assets/icon.svg" width="64" height="64" alt="">

# Ratio (Prototyp)

Aktien verstehen, vergleichen und einordnen. Klickbarer Prototyp zum
[PRD](https://claude.ai/artifact/9SHk4jgDPWB1KdxEnEDg7F). Alle Kurse, Kennzahlen und Meldungen sind
**Demo-Daten**: illustrativ, teils erfunden und nicht aktuell. Keine Anlageberatung.

## Starten

```bash
npm install
npm run dev        # http://localhost:3000
```

Weitere Befehle: `npm test` (Kennzahlen-Engine und Demo-Daten), `npm run lint`, `npm run typecheck`,
`npm run build`.

## Navigation

Vier Orte statt sieben, dazu Suche und Einstellungen. Auf dem Desktop eine Seitenleiste mit Watchlist,
auf dem Handy eine Tab-Leiste mit eigenem Suchknopf.

| Route | Inhalt |
| --- | --- |
| `/` Übersicht | Depotwert mit Verlauf, „Heute wichtig“, Depot und Watchlist in einer Tabelle mit Bewertungsband, Aufteilung, Depot-Kennzahlen, relevante News, Termine |
| `/maerkte` Märkte | Überblick: Indizes, Sektoren, Themen, Sektor-Radar (Cloud-Marktanteile) |
| `/maerkte/screener` | Screener mit Presets, Sektorwahl, Filtern und Bewertungsband |
| `/maerkte/vergleich` | 2–4 Aktien: indexierter Kursverlauf, Zusammenfassung, fünf Fragen, alle Kennzahlen mit Bestwert je Zeile |
| `/news` News | Feed „Für dich“ oder alle, Filter nach Wirkung und Thema, Einordnung je Meldung, Bezug zur These, Kalender, Sektoren folgen |
| `/lernen` Lernen | Lernpfad in 9 Schritten, fünf Fragen, Glossar; jede Lektion mit Formel, Beispiel, Simulator und Quiz |
| `/aktie/[ticker]` | Überblick (Kurs, fairer Wert mit Bewertungsband, fünf Fragen), Finanzen (10 Jahre/8 Quartale), Bewertung (Bewertungslabor mit Matrix, Reverse-Bewertung, Szenario-Planer, DCF-Check im Profi-Modus), News, These (These, Rating, Earnings-Checkliste, Katalysatoren) |
| `/einstellungen` | Konto, Abo Free/Plus/Pro (simuliert), Erklärmodus Einsteiger/Profi, Benachrichtigungen, Rechtliches, Daten zurücksetzen |

Alte Adressen (`/portfolio`, `/entdecken`, `/vergleich`, `/profil`) leiten weiter. Überall: Suche mit ⌘K,
„Frag Ratio“ (regelbasiert, verweigert Kauf-/Verkaufsempfehlungen), Info-Sheet zu jeder Kennzahl.

## Design

- Apple-Designsprache: Systemschrift (SF Pro), helles und dunkles Erscheinungsbild nach Systemeinstellung, ein Akzent (Blau) für Aktionen und „deine Bewertung“, Grün/Rot nur für Veränderungen.
- Glas nur auf der Bedienebene (Seitenleiste, Toolbar beim Scrollen, Tab-Leiste, Sheets, Suche), nie auf Inhalten. Fallbacks für reduzierte Transparenz, erhöhten Kontrast und reduzierte Bewegung.
- Signaturelement **Bewertungsband**: eine Skala von Bear-Tief bis Bull-Hoch, das Base-Szenario als dunkles Segment, der faire Wert als blauer Strich, der Kurs als Punkt. Es steht auf der Aktienseite, in Übersicht, Screener und Vergleich.
- Gestaltungsbausteine in `src/components/ui.tsx` (Card, PageHeader, Segmented, SubNav, Button, Sheet …), Diagramme in `src/components/charts.tsx`, Farbwerte als CSS-Variablen in `src/app/globals.css`.

## Aufbau

- `src/lib/engine/metrics.ts`: reine Formeln (EPS, KGV, PEG, EV, FCF, ROIC, WACC, DCF …), getestet mit den Prüfbeispielen aus dem PRD.
- `src/lib/data/`: Demo-Universum (12 US-Aktien) und deterministischer Generator. `companies.ts` ist die Stelle, an der später ein lizenzierter Datenanbieter angeschlossen wird.
- `src/lib/insights.ts`: Regeln für die fünf Fragen, Rating-, Szenario- und These-Startwerte.
- `src/lib/ai/ask.ts`: Frag Ratio als Regelwerk; später Claude mit demselben Kontext. Zahlen kommen immer aus der Engine.
- `src/lib/store.ts`: Nutzerzustand (Watchlist, Positionen, Thesen …) in `localStorage`, später im Nutzerkonto.
- Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, zustand. Diagramme sind handgeschriebenes SVG.

Created in [T3 Code](https://t3.codes).
