import { LoadingButton } from '@/components/LoadingButton';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { cn } from '@/lib/utils';
import { cardPreset, cardPresetHover, buttonPreset } from '@/lib/designTokens';
import { fadeInUp, staggerContainer, defaultTransition } from '@/lib/animations';
import { getChristmasMarketStatusLabel } from '@/lib/christmasMarkets';

import { useChristmasMarketManagement } from '@/hooks/useChristmasMarketManagement';

import { motion } from '@/components/motion';
import { AlertCircle, ArrowLeft, Edit, Plus, Trash2, TreePine } from 'lucide-react';

function ChristmasMarketCardSkeleton() {
  return (
    <Card className={cn(cardPreset, 'p-4 flex flex-col justify-between h-full')}>
      <CardHeader>
        <Skeleton className="h-6 w-3/4 rounded" />
        <Skeleton className="h-4 w-1/2 rounded mt-2" />
      </CardHeader>
      <CardContent className="flex-grow space-y-2">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-4 w-2/3 rounded" />
      </CardContent>
      <CardFooter className="flex gap-2">
        <Skeleton className="h-9 flex-1 rounded-xl" />
        <Skeleton className="h-9 w-20 rounded-xl" />
      </CardFooter>
    </Card>
  );
}

export function ChristmasMarketManagementContent() {
  const {
    navigate,
    markets,
    loading,
    loadFailed,
    loadMarkets,
    isAdminOrSuperAdmin,
    userRole,
    deletingId,
    handleDelete,
    marketsEnabled,
    isUpdatingFlag,
    handleFlagToggle,
  } = useChristmasMarketManagement();

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="relative z-10 min-h-screen bg-muted !bg-transparent px-2 sm:px-4 py-4 sm:py-6 overflow-x-hidden">
        <div className="max-w-5xl mx-auto space-y-6">
          <motion.div
            initial="initial"
            animate="animate"
            variants={fadeInUp}
            transition={defaultTransition}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <LoadingButton
                variant="outline"
                size="icon"
                onClick={() => navigate('/')}
                className={cn(buttonPreset)}
                aria-label="Zurück zum Dashboard"
              >
                <ArrowLeft className="h-4 w-4" />
              </LoadingButton>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2">
                  <TreePine className="h-7 w-7 shrink-0" />
                  Weihnachtsmärkte
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Weihnachtsmärkte anlegen, bearbeiten und über das Feature-Flag in der App
                  anzeigen.
                </p>
              </div>
            </div>
            <LoadingButton
              onClick={() => navigate('/christmas-markets/new')}
              className={cn(buttonPreset, 'w-full sm:w-auto sm:shrink-0')}
              disabled={!isAdminOrSuperAdmin}
            >
              <Plus className="h-4 w-4 mr-2" />
              Neuer Weihnachtsmarkt
            </LoadingButton>
          </motion.div>

          {!isAdminOrSuperAdmin && userRole !== null && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Berechtigung</AlertTitle>
              <AlertDescription>
                Nur Admin oder Super-Admin können Weihnachtsmärkte anlegen oder bearbeiten.
              </AlertDescription>
            </Alert>
          )}

          {isAdminOrSuperAdmin && (
            <Card className={cn(cardPreset)}>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <Label
                      htmlFor="christmas-markets-flag"
                      className="text-foreground font-semibold"
                    >
                      Weihnachtsmärkte in der App anzeigen
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Steuert Hero und Bereich im Entdecken-Hub der App; Märkte bleiben hier weiter
                      pflegbar.
                    </p>
                    {marketsEnabled !== null && (
                      <Badge variant={marketsEnabled ? 'default' : 'secondary'}>
                        {marketsEnabled ? 'Aktiviert' : 'Deaktiviert'}
                      </Badge>
                    )}
                  </div>
                  {marketsEnabled === null ? (
                    <Skeleton className="h-6 w-12 rounded-full shrink-0" />
                  ) : (
                    <Switch
                      id="christmas-markets-flag"
                      checked={marketsEnabled}
                      onCheckedChange={handleFlagToggle}
                      disabled={isUpdatingFlag}
                      aria-label="Weihnachtsmärkte in der App anzeigen"
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map(i => (
                <ChristmasMarketCardSkeleton key={i} />
              ))}
            </div>
          ) : loadFailed ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Weihnachtsmärkte konnten nicht geladen werden</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>Bitte prüfe deine Verbindung und versuche es erneut.</p>
                <LoadingButton
                  variant="outline"
                  size="sm"
                  className={cn(buttonPreset)}
                  onClick={() => void loadMarkets()}
                >
                  Erneut laden
                </LoadingButton>
              </AlertDescription>
            </Alert>
          ) : markets.length === 0 ? (
            <Card className={cn(cardPreset)}>
              <CardHeader>
                <CardTitle className="text-foreground">Keine Weihnachtsmärkte</CardTitle>
                <CardDescription>Lege den ersten Weihnachtsmarkt an.</CardDescription>
              </CardHeader>
              <CardContent>
                <LoadingButton
                  onClick={() => navigate('/christmas-markets/new')}
                  className={cn(buttonPreset)}
                  disabled={!isAdminOrSuperAdmin}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Weihnachtsmarkt erstellen
                </LoadingButton>
              </CardContent>
            </Card>
          ) : (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {markets.map((market, index) => (
                <motion.div
                  key={market.id}
                  variants={fadeInUp}
                  transition={{ ...defaultTransition, delay: index * 0.04 }}
                >
                  <Card className={cn(cardPresetHover, 'h-full flex flex-col')}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-lg text-foreground line-clamp-2">
                          {market.name}
                        </CardTitle>
                        <Badge variant="outline" className="shrink-0">
                          {getChristmasMarketStatusLabel(market)}
                        </Badge>
                      </div>
                      <CardDescription className="text-muted-foreground">
                        {market.city} · {market.place}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                      <p>
                        {market.periodLabel} · {market.openingHoursLabel}
                      </p>
                      {market.highlights.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {market.highlights.map(highlight => (
                            <Badge key={highlight} variant="secondary">
                              {highlight}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="flex flex-wrap gap-2">
                      <LoadingButton
                        size="sm"
                        variant="outline"
                        className={cn(buttonPreset)}
                        onClick={() => navigate(`/christmas-markets/${market.id}/edit`)}
                        disabled={!isAdminOrSuperAdmin}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Bearbeiten
                      </LoadingButton>
                      <LoadingButton
                        size="sm"
                        variant="destructive"
                        className="shrink-0"
                        onClick={() => void handleDelete(market.id)}
                        disabled={!isAdminOrSuperAdmin || deletingId === market.id}
                        isLoading={deletingId === market.id}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Löschen
                      </LoadingButton>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
