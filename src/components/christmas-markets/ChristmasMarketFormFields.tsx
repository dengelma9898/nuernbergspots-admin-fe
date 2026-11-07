import { LoadingButton } from '@/components/LoadingButton';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LocationSearch } from '@/components/ui/LocationSearch';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { cn } from '@/lib/utils';
import { cardPreset, inputPreset, buttonPreset } from '@/lib/designTokens';
import { fadeInUp, defaultTransition } from '@/lib/animations';

import type { useChristmasMarketForm } from '@/hooks/useChristmasMarketForm';

import { motion } from '@/components/motion';
import { AlertCircle, ArrowLeft, X } from 'lucide-react';

export type ChristmasMarketFormFieldsProps = ReturnType<typeof useChristmasMarketForm>;

export function ChristmasMarketFormFields(props: ChristmasMarketFormFieldsProps) {
  const {
    isEdit,
    isAdminOrSuperAdmin,
    userRole,
    loadingMarket,
    loadFailed,
    loadMarket,
    saving,
    validationErrors,
    values,
    setField,
    highlightInput,
    setHighlightInput,
    addHighlight,
    removeHighlight,
    searchValue,
    handleLocationSelect,
    handleSubmit,
    navigate,
  } = props;

  if (loadingMarket && isEdit) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <div className="relative z-10 min-h-screen bg-muted !bg-transparent px-2 sm:px-4 py-6">
          <div className="max-w-3xl mx-auto space-y-4">
            <Skeleton className="h-10 w-48 rounded-xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (loadFailed) {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <div className="relative z-10 min-h-screen bg-muted !bg-transparent px-2 sm:px-4 py-6">
          <div className="max-w-3xl mx-auto space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Weihnachtsmarkt konnte nicht geladen werden</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>Bitte versuche es erneut oder kehre zur Liste zurück.</p>
                <div className="flex flex-wrap gap-2">
                  <LoadingButton
                    variant="outline"
                    size="sm"
                    className={cn(buttonPreset)}
                    onClick={() => void loadMarket()}
                  >
                    Erneut laden
                  </LoadingButton>
                  <LoadingButton
                    variant="outline"
                    size="sm"
                    className={cn(buttonPreset)}
                    onClick={() => navigate('/christmas-markets')}
                  >
                    Zur Liste
                  </LoadingButton>
                </div>
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  const disabled = !isAdminOrSuperAdmin || saving;

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="relative z-10 min-h-screen bg-muted !bg-transparent px-2 sm:px-4 py-4 sm:py-6 overflow-x-hidden">
        <div className="max-w-3xl mx-auto space-y-6">
          <motion.div
            initial="initial"
            animate="animate"
            variants={fadeInUp}
            transition={defaultTransition}
            className="flex items-center gap-3"
          >
            <LoadingButton
              variant="outline"
              size="icon"
              onClick={() => navigate('/christmas-markets')}
              className={cn(buttonPreset)}
              aria-label="Zurück zur Liste"
            >
              <ArrowLeft className="h-4 w-4" />
            </LoadingButton>
            <h1 className="text-2xl font-bold text-foreground">
              {isEdit ? 'Weihnachtsmarkt bearbeiten' : 'Neuer Weihnachtsmarkt'}
            </h1>
          </motion.div>

          {!isAdminOrSuperAdmin && userRole !== null && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Keine Schreibrechte</AlertTitle>
              <AlertDescription>
                Nur Admin oder Super-Admin können Weihnachtsmärkte speichern.
              </AlertDescription>
            </Alert>
          )}

          <motion.form
            onSubmit={handleSubmit}
            variants={fadeInUp}
            initial="initial"
            animate="animate"
            transition={defaultTransition}
            className="space-y-6"
          >
            {validationErrors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Bitte korrigiere die folgenden Fehler</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1 mt-2">
                    {validationErrors.map(error => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            <Card className={cn(cardPreset)}>
              <CardHeader>
                <CardTitle className="text-foreground">Stammdaten</CardTitle>
                <CardDescription>Name, Stadt, Ort und Beschreibung.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="market-name" className="text-foreground">
                    Name *
                  </Label>
                  <Input
                    id="market-name"
                    value={values.name}
                    onChange={e => setField('name', e.target.value)}
                    className={cn(inputPreset)}
                    disabled={disabled}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="market-city" className="text-foreground">
                      Stadt *
                    </Label>
                    <Input
                      id="market-city"
                      value={values.city}
                      onChange={e => setField('city', e.target.value)}
                      className={cn(inputPreset)}
                      disabled={disabled}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="market-place" className="text-foreground">
                      Ort/Platz *
                    </Label>
                    <Input
                      id="market-place"
                      value={values.place}
                      onChange={e => setField('place', e.target.value)}
                      className={cn(inputPreset)}
                      disabled={disabled}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="market-description" className="text-foreground">
                    Beschreibung
                  </Label>
                  <Textarea
                    id="market-description"
                    value={values.description}
                    onChange={e => setField('description', e.target.value)}
                    className={cn(inputPreset, 'min-h-[120px]')}
                    disabled={disabled}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className={cn(cardPreset)}>
              <CardHeader>
                <CardTitle className="text-foreground">Zeitraum & Öffnungszeiten</CardTitle>
                <CardDescription>
                  Anzeigetexte für die App plus optionale Daten für den Status.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="market-period" className="text-foreground">
                      Zeitraum-Label *
                    </Label>
                    <Input
                      id="market-period"
                      value={values.periodLabel}
                      onChange={e => setField('periodLabel', e.target.value)}
                      placeholder="z. B. 28. Nov – 24. Dez"
                      className={cn(inputPreset)}
                      disabled={disabled}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="market-opening" className="text-foreground">
                      Öffnungszeiten-Label *
                    </Label>
                    <Input
                      id="market-opening"
                      value={values.openingHoursLabel}
                      onChange={e => setField('openingHoursLabel', e.target.value)}
                      placeholder="z. B. täglich 10–21 Uhr"
                      className={cn(inputPreset)}
                      disabled={disabled}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="market-start" className="text-foreground">
                      Startdatum
                    </Label>
                    <Input
                      id="market-start"
                      type="date"
                      value={values.startDate}
                      onChange={e => setField('startDate', e.target.value)}
                      className={cn(inputPreset)}
                      disabled={disabled}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="market-end" className="text-foreground">
                      Enddatum
                    </Label>
                    <Input
                      id="market-end"
                      type="date"
                      value={values.endDate}
                      onChange={e => setField('endDate', e.target.value)}
                      className={cn(inputPreset)}
                      disabled={disabled}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={cn(cardPreset)}>
              <CardHeader>
                <CardTitle className="text-foreground">Position</CardTitle>
                <CardDescription>
                  Ort per Suche wählen (füllt Platz, Stadt und Koordinaten) oder Koordinaten manuell
                  eingeben.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Ort suchen</Label>
                  <LocationSearch
                    value={searchValue}
                    onChange={handleLocationSelect}
                    placeholder="Platz oder Adresse suchen…"
                    debounce={1000}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="market-latitude" className="text-foreground">
                      Latitude *
                    </Label>
                    <Input
                      id="market-latitude"
                      inputMode="decimal"
                      value={values.latitude}
                      onChange={e => setField('latitude', e.target.value)}
                      placeholder="49.4521"
                      className={cn(inputPreset)}
                      disabled={disabled}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="market-longitude" className="text-foreground">
                      Longitude *
                    </Label>
                    <Input
                      id="market-longitude"
                      inputMode="decimal"
                      value={values.longitude}
                      onChange={e => setField('longitude', e.target.value)}
                      placeholder="11.0767"
                      className={cn(inputPreset)}
                      disabled={disabled}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={cn(cardPreset)}>
              <CardHeader>
                <CardTitle className="text-foreground">Bild & Highlights</CardTitle>
                <CardDescription>Bild-URL mit Vorschau und Stichpunkte als Chips.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="market-image" className="text-foreground">
                    Bild-URL
                  </Label>
                  <Input
                    id="market-image"
                    type="url"
                    value={values.imageUrl}
                    onChange={e => setField('imageUrl', e.target.value)}
                    placeholder="https://…"
                    className={cn(inputPreset)}
                    disabled={disabled}
                  />
                  {values.imageUrl.trim() && (
                    <img
                      src={values.imageUrl.trim()}
                      alt="Vorschau des Weihnachtsmarkts"
                      className="w-full max-h-56 object-cover rounded-lg border border-secondary"
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="market-highlight" className="text-foreground">
                    Highlights
                  </Label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      id="market-highlight"
                      value={highlightInput}
                      onChange={e => setHighlightInput(e.target.value)}
                      placeholder="Highlight eingeben…"
                      className={cn(inputPreset)}
                      disabled={disabled}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addHighlight();
                        }
                      }}
                    />
                    <LoadingButton
                      type="button"
                      variant="secondary"
                      className={cn(buttonPreset, 'shrink-0')}
                      onClick={addHighlight}
                      disabled={disabled}
                    >
                      Highlight hinzufügen
                    </LoadingButton>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {values.highlights.map(highlight => (
                      <Badge key={highlight} variant="outline" className="pl-2 pr-1 py-1 gap-1">
                        {highlight}
                        <button
                          type="button"
                          className="rounded-full p-0.5"
                          onClick={() => removeHighlight(highlight)}
                          aria-label={`Highlight ${highlight} entfernen`}
                          disabled={disabled}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                    {values.highlights.length === 0 && (
                      <span className="text-sm text-muted-foreground">Noch keine Highlights.</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-4">
              <LoadingButton
                type="submit"
                isLoading={saving}
                disabled={!isAdminOrSuperAdmin}
                className={cn(buttonPreset, 'flex-1')}
              >
                {isEdit ? 'Weihnachtsmarkt aktualisieren' : 'Weihnachtsmarkt erstellen'}
              </LoadingButton>
              <LoadingButton
                type="button"
                variant="outline"
                onClick={() => navigate('/christmas-markets')}
                className={cn(buttonPreset, 'flex-1')}
              >
                Abbrechen
              </LoadingButton>
            </div>
          </motion.form>
        </div>
      </div>
    </div>
  );
}
