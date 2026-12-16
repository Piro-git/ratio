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

## Bereiche

| Route | Inhalt |
| --- | --- |
| `/` Heute | Depotwert mit Verlauf, Tages-Briefing, Watchlist, Signale, relevante News, Termine, Weiterlernen, Markt |
| `/portfolio` | Positionen (hinzufügen, bearbeiten, löschen), Aufteilung nach Aktie/Sektor, Depot-Kennzahlen; Watchlist mit Free-Limit und Sektoren folgen |
| `/entdecken` | Sektoren, Themen, Screener mit Presets und Filtern, Sektor-Radar (Cloud-Marktanteile) |
| `/vergleich` | 2–4 Aktien: indexierter Kursverlauf, fünf Fragen, alle Kennzahlen mit Bestwert je Zeile, Zusammenfassung in Worten |
| `/news` | Feed „Für dich“ oder alle, Filter nach Wirkung und Thema, Einordnung je Meldung, Bezug zur These, Kalender |
| `/lernen` | Lernpfad in 9 Schritten, fünf Fragen, Glossar; jede Lektion mit Formel, Beispiel, Simulator und Quiz |
| `/profil` | Free/Plus/Pro (simuliert), Erklärmodus Einsteiger/Profi, Darstellung, Benachrichtigungen, Daten zurücksetzen |
| `/aktie/[ticker]` | Überblick (Kurs, fünf Fragen, fairer Wert), Finanzen (10 Jahre/8 Quartale), Bewertung (Bewertungslabor mit Matrix, Reverse-Bewertung, Szenario-Planer, DCF-Check im Profi-Modus), News, These (These, Rating, Earnings-Checkliste, Katalysatoren) |

Überall: Suche mit ⌘K, „Frag Ratio“ (regelbasiert, verweigert Kauf-/Verkaufsempfehlungen), Info-Sheet zu jeder Kennzahl.

## Aufbau

- `src/lib/engine/metrics.ts`: reine Formeln (EPS, KGV, PEG, EV, FCF, ROIC, WACC, DCF …), getestet mit den Prüfbeispielen aus dem PRD.
- `src/lib/data/`: Demo-Universum (12 US-Aktien) und deterministischer Generator. `companies.ts` ist die Stelle, an der später ein lizenzierter Datenanbieter angeschlossen wird.
- `src/lib/insights.ts`: Regeln für die fünf Fragen, Rating-, Szenario- und These-Startwerte.
- `src/lib/ai/ask.ts`: Frag Ratio als Regelwerk; später Claude mit demselben Kontext. Zahlen kommen immer aus der Engine.
- `src/lib/store.ts`: Nutzerzustand (Watchlist, Positionen, Thesen …) in `localStorage`, später im Nutzerkonto.
- Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, zustand. Diagramme sind handgeschriebenes SVG.

Created in [T3 Code](https://t3.codes).
