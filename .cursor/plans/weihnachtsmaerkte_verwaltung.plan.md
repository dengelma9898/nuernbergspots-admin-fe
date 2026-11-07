---
name: Weihnachtsmärkte Verwaltung und Feature-Schalter
overview: Neue Admin-Verwaltung Weihnachtsmärkte (Liste + Erstellen/Bearbeiten nach festem Schema) analog Adventskalender/Taxistandorte, plus Schalter für das zentrale Feature-Flag christmas-markets in der bestehenden Feature-Flags-Verwaltung.
todos:
  - id: model-service
    content: src/models/christmas-market.ts (Entity + Create/Patch-DTO) und src/services/christmasMarketService.ts (useXService über useApi, Endpunkte registrieren)
    status: completed
  - id: list-form
    content: Liste + Formular (Hooks useChristmasMarketManagement/useChristmasMarketForm mit useState-Muster, Formularfelder inkl. Datumsfelder, Koordinaten/LocationSearch, Highlights-Tag-Eingabe, Bild-URL)
    status: completed
  - id: routes-nav
    content: Routen /christmas-markets, /christmas-markets/new, /christmas-markets/:id/edit in routes.tsx; Einträge in adminNavigation.ts und dashboardNavigationConfig.ts
    status: completed
  - id: feature-toggle
    content: Feature-Flag christmas-markets als Switch in FeatureFlagsManagement (zentraler Flag-Endpunkt des Backends), optional zusätzlich Toggle auf der Markt-Liste wie beim Adventskalender
    status: completed
  - id: tests-validate
    content: Service-/Listen-/Hook-Tests (Vitest/RTL), optional e2e/christmas-markets-smoke.spec.ts; npm run validate grün
    status: completed
isProject: false
---

# Weihnachtsmärkte: Admin-FE-Verwaltung

## Kontext

- Backend liefert die Domäne `christmas-markets` (siehe Backend-Plan
  `weihnachtsmaerkte_domain_flag_seed.plan.md`): Lesen für
  Authentifizierte, Schreiben nur `admin`/`super_admin`; Sichtbarkeit
  steuert das zentrale Feature-Flag `christmas-markets`
  (`GET/PATCH /feature-flags/...`).
- Vorbilder im FE: **Adventskalender** (saisonales Feature, Liste +
  Formular + Feature-Schalter) und **Taxistandorte** (schlankes
  CRUD-Schema); für Medien/Adresse ggf. `curated-spots`
  (`LocationSearch`, Upload-Muster). Projektmuster: Pages dünn,
  Logik in Hooks, API in Services, Typen in `src/models/`
  (CONSTITUTION §2.3–2.4); **kein** react-hook-form/zod/React Query –
  `useState` + manuelle Validierung wie alle bestehenden Formulare.

## 1. Model & Service

- `src/models/christmas-market.ts`:
  `ChristmasMarket` (id, name, city, place, description, periodLabel,
  openingHoursLabel, startDate?, endDate?, latitude, longitude,
  imageUrl?, highlights[], createdAt/updatedAt) sowie
  `CreateChristmasMarketDto` / `PatchChristmasMarketDto`.
- `src/services/christmasMarketService.ts`: `useChristmasMarketService()`
  über `useApi()` (fetch-Client, `{ data }`-Unwrap); Pfade entweder in
  `endpoints` (`src/lib/api.ts`) registrieren oder Inline wie
  Adventskalender:
  `getAll()`, `getById(id)`, `create(dto)`, `update(id, dto)`,
  `remove(id)`.
- Flag-Zugriff über den bestehenden Feature-Flags-Service (wie
  `FeatureFlagsManagement` ihn nutzt): `getFlag('christmas-markets')` /
  `updateFlag(...)`; falls noch nicht vorhanden, analog
  `businessEventsSettingsService` ergänzen.

## 2. Seiten (analog Adventskalender-Struktur)

- `src/pages/christmas-markets/ChristmasMarketList.tsx` (dünn) +
  `src/components/christmas-markets/ChristmasMarketManagementContent.tsx`
  - `src/hooks/useChristmasMarketManagement.ts`:
    Liste (Name, Stadt, Zeitraum-Label, Status aus start/endDate:
    „läuft“, „ab …“, „beendet“), Aktionen Neu/Bearbeiten/Löschen
    (mit Bestätigung wie `CuratedSpotList`), Lade-/Leer-/Fehlerzustände
    (Skeleton statt Spinner, CONSTITUTION §5.2).
- Formular: `ChristmasMarketForm.tsx` (Page/Bridge) +
  `useChristmasMarketForm.ts` + Formularfelder-Komponente entlang
  `CuratedSpotFormFields`:
  - Text: Name*, Stadt*, Ort/Platz*, Beschreibung (Textarea),
    Zeitraum-Label*, Öffnungszeiten-Label*
  - Daten: Start-/Enddatum (`<input type="date">`), Regel End ≥ Start
  - Position: Latitude/Longitude als Zahlenfelder **plus**
    `LocationSearch` wie bei Curated Spots (füllt Platz/Koordinaten)
  - Bild: `imageUrl` als URL-Feld mit Vorschau; optional Phase 2:
    Upload wie Adventskalender (`useValidatedImageUpload` +
    separater Upload-Call) – erst wenn Backend Upload-Endpunkt hat
  - Highlights: Tag-Eingabe (Eingabefeld + Chips, Entfernen per Klick)
  - Validierung manuell (`validationErrors[]`, Pflichtfelder,
    Koordinaten-Bereiche, Datum) wie `useCuratedSpotForm`
- Nach Speichern zurück zur Liste (Navigation wie Taxi-Standorte).

## 3. Routing & Navigation

1. `src/routes.tsx`: `/christmas-markets`,
   `/christmas-markets/new`, `/christmas-markets/:id/edit` unter
   `PrivateRoute` + `AdminLayout`.
2. `src/lib/adminNavigation.ts`: Eintrag in `adminNavGroups`
   (Gruppe nahe Adventskalender/Spots), ggf. `routeSegmentLabels`.
3. `src/utils/dashboardNavigationConfig.ts`: Dashboard-Kachel
   (zieht Command Palette automatisch mit).

## 4. Feature-Schalter (Flag `christmas-markets`)

- Primär: Karte/Switch in `src/pages/FeatureFlagsManagement.tsx`
  erweitern (bestehende Seite für die zentralen Flags `community`,
  `kids-spots`; `Switch` aus `@/components/ui/switch`, Berechtigung
  wie dort geregelt). Text: „Weihnachtsmärkte in der App anzeigen“.
- Optionaler Komfort: derselbe Switch zusätzlich oben auf der
  Markt-Liste (Muster Adventskalender `getFeatureStatus`/
  `setFeatureStatus`), damit Pflegen und Aktivieren an einem Ort
  passieren. Beide Schalter nutzen denselben Flag-Endpunkt – keinen
  zweiten Wahrheitsort einführen.
- Hinweis-Text am Schalter: „Steuert Hero und Bereich im
  Entdecken-Hub der App; Märkte bleiben hier weiter pflegbar.“

## 5. Tests & Abschluss

- Vitest/RTL: `src/services/__tests__/christmasMarketService.test.ts`
  (useApi-Mock, Pfade/DTO-Mapping), Listen-Test (Rendern, Löschen,
  Navigation), Hook-Test Formular (Validierung End ≥ Start,
  Highlights-Tags), `src/lib/__tests__/adminNavigation.test.ts`
  ergänzen.
- Optional E2E-Smoke `e2e/christmas-markets-smoke.spec.ts` analog
  `kids-spots-smoke.spec.ts` (Login-Helper, `getByRole`).
- Abschluss-Gate: `npm run validate` (Type-check, Lint, Format,
  Unit-Tests). Fach-API bleibt im Backend-Repo dokumentiert
  (`docs/flutter-christmas-markets-integration.md`).

## Abhängigkeiten

- Läuft gegen das Backend aus dem Backend-Plan (Endpunkte + Flag).
  Entwicklung vorher gegen gemockte Services möglich (Test-Mocks).
- Reihenfolge: Model/Service → Liste/Formular → Navigation →
  Flag-Schalter → Tests.
