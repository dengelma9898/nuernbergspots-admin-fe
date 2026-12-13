import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

import { cn } from '@/lib/utils';
import { cardPreset, cardPresetHover, buttonPreset, inputPreset } from '@/lib/designTokens';
import { fadeInUp, staggerContainer, defaultTransition } from '@/lib/animations';
import {
  KIDS_EQUIPMENT_TAG_LABELS,
  KIDS_LOCATION_TYPE_LABELS,
  formatKidsInvisibleReasons,
  getKidsInvisibleReasons,
  isKidsSpot,
} from '@/lib/kidsSpots';

import { useCuratedSpotService } from '@/services/curatedSpotService';
import { useUserService } from '@/services/userService';
import { useAuth } from '@/contexts/AuthContext';
import { CuratedSpot } from '@/models/curated-spot';
import { UserType } from '@/models/users';

import { toast } from 'sonner';
import { showUserFriendlyError, showSuccessMessage } from '@/utils/errorUtils';

import { motion } from '@/components/motion';
import {
  AlertCircle,
  ArrowLeft,
  Baby,
  Edit,
  EyeOff,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

function KidsSpotCardSkeleton() {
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

const STATUS_LABELS: Record<CuratedSpot['status'], string> = {
  PENDING: 'Ausstehend',
  ACTIVE: 'Aktiv',
};

function formatAddress(spot: CuratedSpot): string {
  return spot.address?.street?.trim()
    ? `${spot.address.street} ${spot.address.houseNumber}, ${spot.address.postalCode} ${spot.address.city}`
    : 'Keine Adresse hinterlegt';
}

export function KidsSpotList() {
  const navigate = useNavigate();
  const curatedSpotService = useCuratedSpotService();
  const curatedSpotServiceRef = useRef(curatedSpotService);
  useEffect(() => {
    curatedSpotServiceRef.current = curatedSpotService;
  }, [curatedSpotService]);

  const userService = useUserService();
  const userServiceRef = useRef(userService);
  useEffect(() => {
    userServiceRef.current = userService;
  }, [userService]);

  const { getUserId } = useAuth();

  const [spots, setSpots] = useState<CuratedSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [userRole, setUserRole] = useState<UserType | null>(null);
  const [actionSpotId, setActionSpotId] = useState<string | null>(null);
  const [qualifySpotId, setQualifySpotId] = useState<string>('');

  const isAdminOrSuperAdmin = userRole === UserType.ADMIN || userRole === UserType.SUPER_ADMIN;

  const kidsSpots = useMemo(() => spots.filter(isKidsSpot), [spots]);
  const qualifiableSpots = useMemo(() => spots.filter(spot => !isKidsSpot(spot)), [spots]);

  const loadSpots = useCallback(async () => {
    try {
      setLoading(true);
      setLoadFailed(false);
      // Admin-Liste (alle Stati); NICHT GET /curated-spots/kids (nur aktiv + Foto, für die App).
      const list = await curatedSpotServiceRef.current.listAdmin();
      setSpots(list);
    } catch (error) {
      setLoadFailed(true);
      // eslint-disable-next-line no-console -- Debug bei Lade-Fehlern
      console.error('Fehler beim Laden der Kids-Spots:', error);
      showUserFriendlyError(error, toast, undefined, 'generic');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUserRole = useCallback(async () => {
    const userId = getUserId();
    if (!userId) return;
    try {
      const profile = await userServiceRef.current.getUserProfile(userId);
      setUserRole(profile.userType);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Fehler beim Laden der Benutzerrolle:', error);
    }
  }, [getUserId]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadSpots();
      void loadUserRole();
    });
  }, [loadSpots, loadUserRole]);

  const handleActivate = async (spotId: string) => {
    if (actionSpotId) return;
    try {
      setActionSpotId(spotId);
      await curatedSpotServiceRef.current.patch(spotId, { status: 'ACTIVE' });
      showSuccessMessage(toast, {
        title: 'Spot freigegeben',
        description: 'Der Spot ist jetzt ACTIVE.',
      });
      await loadSpots();
    } catch (error) {
      showUserFriendlyError(error, toast, () => handleActivate(spotId), 'generic');
    } finally {
      setActionSpotId(null);
    }
  };

  const handleDelete = async (spotId: string) => {
    if (actionSpotId) return;
    if (!confirm('Spot wirklich löschen? (Soft-Delete im Backend)')) return;
    try {
      setActionSpotId(spotId);
      await curatedSpotServiceRef.current.delete(spotId);
      showSuccessMessage(toast, {
        title: 'Spot gelöscht',
        description: 'Der Spot wurde als gelöscht markiert.',
      });
      await loadSpots();
    } catch (error) {
      showUserFriendlyError(error, toast, () => handleDelete(spotId), 'generic');
    } finally {
      setActionSpotId(null);
    }
  };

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
                  <Baby className="h-7 w-7 shrink-0" />
                  Kids-Spots
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Kuratierte Spots mit Kids-Profil. Die Kids-Ansicht der App zeigt nur aktive Spots
                  mit mindestens einem Foto.
                </p>
              </div>
            </div>
            <LoadingButton
              onClick={() => navigate('/kids-spots/new')}
              className={cn(buttonPreset, 'w-full sm:w-auto sm:shrink-0')}
              disabled={!isAdminOrSuperAdmin}
            >
              <Plus className="h-4 w-4 mr-2" />
              Neuer Kids-Spot
            </LoadingButton>
          </motion.div>

          {!isAdminOrSuperAdmin && userRole !== null && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Berechtigung</AlertTitle>
              <AlertDescription>
                Nur Admin oder Super-Admin können Kids-Spots anlegen oder bearbeiten.
              </AlertDescription>
            </Alert>
          )}

          {!loading && !loadFailed && qualifiableSpots.length > 0 && (
            <Card className={cn(cardPreset)}>
              <CardHeader>
                <CardTitle className="text-foreground text-lg">
                  Vorhandenen Spot als Kids-Spot qualifizieren
                </CardTitle>
                <CardDescription>
                  Wähle einen bestehenden kuratierten Spot und lege sein Kids-Profil an.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="space-y-2 flex-1">
                  <Label htmlFor="qualify-spot" className="text-foreground">
                    Kuratierter Spot
                  </Label>
                  <Select
                    value={qualifySpotId}
                    onValueChange={setQualifySpotId}
                    disabled={!isAdminOrSuperAdmin}
                  >
                    <SelectTrigger id="qualify-spot" className={cn(inputPreset)}>
                      <SelectValue placeholder="Spot auswählen…" />
                    </SelectTrigger>
                    <SelectContent>
                      {qualifiableSpots.map(spot => (
                        <SelectItem key={spot.id} value={spot.id}>
                          {spot.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <LoadingButton
                  className={cn(buttonPreset, 'w-full sm:w-auto')}
                  disabled={!isAdminOrSuperAdmin || !qualifySpotId}
                  onClick={() => navigate(`/kids-spots/${qualifySpotId}/edit`)}
                >
                  Qualifizieren
                </LoadingButton>
              </CardContent>
            </Card>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map(i => (
                <KidsSpotCardSkeleton key={i} />
              ))}
            </div>
          ) : loadFailed ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Kids-Spots konnten nicht geladen werden</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>Bitte prüfe deine Verbindung und versuche es erneut.</p>
                <LoadingButton
                  variant="outline"
                  size="sm"
                  className={cn(buttonPreset)}
                  onClick={() => void loadSpots()}
                >
                  Erneut laden
                </LoadingButton>
              </AlertDescription>
            </Alert>
          ) : kidsSpots.length === 0 ? (
            <Card className={cn(cardPreset)}>
              <CardHeader>
                <CardTitle className="text-foreground">Keine Kids-Spots</CardTitle>
                <CardDescription>
                  Lege den ersten Kids-Spot an oder qualifiziere einen bestehenden Spot.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LoadingButton
                  onClick={() => navigate('/kids-spots/new')}
                  className={cn(buttonPreset)}
                  disabled={!isAdminOrSuperAdmin}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Kids-Spot erstellen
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
              {kidsSpots.map((spot, index) => {
                const reasons = getKidsInvisibleReasons(spot.status, spot.imageUrls?.length ?? 0);
                const profile = spot.kidsProfile;
                return (
                  <motion.div
                    key={spot.id}
                    variants={fadeInUp}
                    transition={{ ...defaultTransition, delay: index * 0.04 }}
                  >
                    <Card className={cn(cardPresetHover, 'h-full flex flex-col')}>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-lg text-foreground line-clamp-2">
                            {spot.name}
                          </CardTitle>
                          <div className="flex flex-wrap justify-end gap-1 shrink-0">
                            <Badge variant="outline">
                              <Baby className="h-3 w-3 mr-1" />
                              Kids-Spot
                            </Badge>
                            <Badge variant={spot.status === 'ACTIVE' ? 'default' : 'secondary'}>
                              {STATUS_LABELS[spot.status] ?? spot.status}
                            </Badge>
                          </div>
                        </div>
                        <CardDescription className="text-muted-foreground">
                          {formatAddress(spot)} · {spot.imageUrls?.length ?? 0} Bild(er)
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex-grow space-y-3 text-sm text-muted-foreground">
                        {profile && (
                          <div className="flex flex-wrap gap-1.5">
                            <Badge variant="secondary">
                              {KIDS_LOCATION_TYPE_LABELS[profile.locationType] ??
                                profile.locationType}
                            </Badge>
                            {profile.suitableForToddlers && (
                              <Badge variant="secondary">Kleinkind</Badge>
                            )}
                            {profile.suitableForSchoolKids && (
                              <Badge variant="secondary">Schulkind</Badge>
                            )}
                            {profile.isFree && <Badge variant="secondary">Kostenlos</Badge>}
                            {profile.isBadWeatherTip && (
                              <Badge variant="secondary">Schlechtwetter-Tipp</Badge>
                            )}
                            {profile.equipmentTags.map(tag => (
                              <Badge key={tag} variant="outline">
                                {KIDS_EQUIPMENT_TAG_LABELS[tag] ?? tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {reasons.length > 0 && (
                          <p className="flex items-start gap-2 text-xs">
                            <EyeOff className="h-4 w-4 shrink-0" />
                            <span>
                              Noch nicht in Kids-Ansicht sichtbar:{' '}
                              {formatKidsInvisibleReasons(reasons)}
                            </span>
                          </p>
                        )}
                      </CardContent>
                      <CardFooter className="flex flex-wrap gap-2">
                        <LoadingButton
                          size="sm"
                          variant="outline"
                          className={cn(buttonPreset)}
                          onClick={() => navigate(`/kids-spots/${spot.id}/edit`)}
                          disabled={!isAdminOrSuperAdmin}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Bearbeiten
                        </LoadingButton>
                        {spot.status === 'PENDING' && (
                          <LoadingButton
                            size="sm"
                            className={cn(buttonPreset)}
                            onClick={() => handleActivate(spot.id)}
                            disabled={!isAdminOrSuperAdmin || actionSpotId === spot.id}
                          >
                            <ShieldCheck className="h-4 w-4 mr-1" />
                            Freigeben
                          </LoadingButton>
                        )}
                        <LoadingButton
                          size="sm"
                          variant="destructive"
                          className="shrink-0"
                          onClick={() => handleDelete(spot.id)}
                          disabled={!isAdminOrSuperAdmin || actionSpotId === spot.id}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Löschen
                        </LoadingButton>
                      </CardFooter>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
