import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import type { LocationResult } from '@/components/ui/LocationSearch';
import { useAuth } from '@/contexts/AuthContext';
import { toDateOnly } from '@/lib/christmasMarkets';
import type { CreateChristmasMarketDto, PatchChristmasMarketDto } from '@/models/christmas-market';
import { UserType } from '@/models/users';
import { useChristmasMarketService } from '@/services/christmasMarketService';
import { useUserService } from '@/services/userService';
import { showSuccessMessage, showUserFriendlyError } from '@/utils/errorUtils';

export interface ChristmasMarketFormValues {
  name: string;
  city: string;
  place: string;
  description: string;
  periodLabel: string;
  openingHoursLabel: string;
  startDate: string;
  endDate: string;
  latitude: string;
  longitude: string;
  imageUrl: string;
  highlights: string[];
}

export function validateChristmasMarketForm(values: ChristmasMarketFormValues): string[] {
  const errors: string[] = [];
  if (!values.name.trim()) errors.push('Bitte einen Namen eingeben.');
  if (!values.city.trim()) errors.push('Bitte eine Stadt eingeben.');
  if (!values.place.trim()) errors.push('Bitte einen Ort/Platz eingeben.');
  if (!values.periodLabel.trim()) errors.push('Bitte ein Zeitraum-Label eingeben.');
  if (!values.openingHoursLabel.trim()) errors.push('Bitte ein Öffnungszeiten-Label eingeben.');

  const start = values.startDate.trim();
  const end = values.endDate.trim();
  if (start && !toDateOnly(start)) errors.push('Das Startdatum ist ungültig.');
  if (end && !toDateOnly(end)) errors.push('Das Enddatum ist ungültig.');
  if (start && end && toDateOnly(start) && toDateOnly(end) && end < start) {
    errors.push('Das Enddatum darf nicht vor dem Startdatum liegen.');
  }

  const latitude = Number(values.latitude.replace(',', '.'));
  if (!values.latitude.trim() || Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
    errors.push('Bitte einen gültigen Breitengrad zwischen -90 und 90 eingeben.');
  }
  const longitude = Number(values.longitude.replace(',', '.'));
  if (!values.longitude.trim() || Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
    errors.push('Bitte einen gültigen Längengrad zwischen -180 und 180 eingeben.');
  }

  const imageUrl = values.imageUrl.trim();
  if (imageUrl) {
    try {
      const url = new URL(imageUrl);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        errors.push('Die Bild-URL muss mit http:// oder https:// beginnen.');
      }
    } catch {
      errors.push('Die Bild-URL ist ungültig.');
    }
  }
  return errors;
}

function marketToLocationResult(
  place: string,
  city: string,
  latitude: number,
  longitude: number
): LocationResult | null {
  if (!place && !city) return null;
  if (latitude === 0 && longitude === 0) return null;
  const label = [place, city].filter(Boolean).join(', ');
  return {
    id: `${latitude}-${longitude}`,
    title: label,
    resultType: 'place',
    position: { lat: latitude, lng: longitude },
    address: {
      label,
      countryCode: 'DE',
      countryName: 'Deutschland',
      stateCode: 'BY',
      state: 'Bayern',
      county: '',
      city,
      district: '',
      street: place,
      postalCode: '',
      houseNumber: '',
    },
  };
}

const EMPTY_VALUES: ChristmasMarketFormValues = {
  name: '',
  city: 'Nürnberg',
  place: '',
  description: '',
  periodLabel: '',
  openingHoursLabel: '',
  startDate: '',
  endDate: '',
  latitude: '',
  longitude: '',
  imageUrl: '',
  highlights: [],
};

export function useChristmasMarketForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const christmasMarketService = useChristmasMarketService();
  const serviceRef = useRef(christmasMarketService);
  useEffect(() => {
    serviceRef.current = christmasMarketService;
  }, [christmasMarketService]);

  const userService = useUserService();
  const userServiceRef = useRef(userService);
  useEffect(() => {
    userServiceRef.current = userService;
  }, [userService]);

  const { getUserId } = useAuth();

  const [userRole, setUserRole] = useState<UserType | null>(null);
  const [loadingMarket, setLoadingMarket] = useState(isEdit);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [values, setValues] = useState<ChristmasMarketFormValues>(EMPTY_VALUES);
  const [highlightInput, setHighlightInput] = useState('');
  const [searchValue, setSearchValue] = useState<LocationResult | null>(null);

  const isAdminOrSuperAdmin = userRole === UserType.ADMIN || userRole === UserType.SUPER_ADMIN;

  const setField = <K extends keyof ChristmasMarketFormValues>(
    key: K,
    value: ChristmasMarketFormValues[K]
  ) => {
    setValues(prev => ({ ...prev, [key]: value }));
  };

  const loadUserRole = useCallback(async () => {
    const userId = getUserId();
    if (!userId) return;
    try {
      const profile = await userServiceRef.current.getUserProfile(userId);
      setUserRole(profile.userType);
    } catch (error) {
      // eslint-disable-next-line no-console -- Debug bei Rollen-Ladefehlern
      console.error('Fehler beim Laden der Benutzerrolle:', error);
    }
  }, [getUserId]);

  const loadMarket = useCallback(async () => {
    if (!id) return;
    try {
      setLoadingMarket(true);
      setLoadFailed(false);
      const market = await serviceRef.current.getById(id);
      const loaded: ChristmasMarketFormValues = {
        name: market.name ?? '',
        city: market.city ?? '',
        place: market.place ?? '',
        description: market.description ?? '',
        periodLabel: market.periodLabel ?? '',
        openingHoursLabel: market.openingHoursLabel ?? '',
        startDate: toDateOnly(market.startDate) ?? '',
        endDate: toDateOnly(market.endDate) ?? '',
        latitude: market.latitude != null ? String(market.latitude) : '',
        longitude: market.longitude != null ? String(market.longitude) : '',
        imageUrl: market.imageUrl ?? '',
        highlights: Array.isArray(market.highlights) ? market.highlights : [],
      };
      setValues(loaded);
      setSearchValue(
        marketToLocationResult(loaded.place, loaded.city, market.latitude, market.longitude)
      );
    } catch (error) {
      setLoadFailed(true);
      // eslint-disable-next-line no-console -- Debug bei Lade-Fehlern
      console.error('Fehler beim Laden des Weihnachtsmarkts:', error);
      showUserFriendlyError(error, toast, undefined, 'generic');
    } finally {
      setLoadingMarket(false);
    }
  }, [id]);

  useEffect(() => {
    void loadUserRole();
  }, [loadUserRole]);

  useEffect(() => {
    if (!id) return;
    queueMicrotask(() => {
      void loadMarket();
    });
  }, [id, loadMarket]);

  const handleLocationSelect = (location: LocationResult | null) => {
    setSearchValue(location);
    if (!location) return;
    setValues(prev => ({
      ...prev,
      place: location.address.label || location.title || prev.place,
      city: location.address.city || prev.city,
      latitude: String(location.position.lat),
      longitude: String(location.position.lng),
    }));
  };

  const addHighlight = () => {
    const label = highlightInput.trim();
    if (!label) return;
    setValues(prev =>
      prev.highlights.some(h => h.toLowerCase() === label.toLowerCase())
        ? prev
        : { ...prev, highlights: [...prev.highlights, label] }
    );
    setHighlightInput('');
  };

  const removeHighlight = (highlight: string) => {
    setValues(prev => ({ ...prev, highlights: prev.highlights.filter(h => h !== highlight) }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || !isAdminOrSuperAdmin) return;

    const errors = validateChristmasMarketForm(values);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    setValidationErrors([]);

    const dto: CreateChristmasMarketDto = {
      name: values.name.trim(),
      city: values.city.trim(),
      place: values.place.trim(),
      description: values.description.trim(),
      periodLabel: values.periodLabel.trim(),
      openingHoursLabel: values.openingHoursLabel.trim(),
      startDate: values.startDate.trim() || undefined,
      endDate: values.endDate.trim() || undefined,
      latitude: Number(values.latitude.replace(',', '.')),
      longitude: Number(values.longitude.replace(',', '.')),
      imageUrl: values.imageUrl.trim() || undefined,
      highlights: values.highlights.map(h => h.trim()).filter(Boolean),
    };

    try {
      setSaving(true);
      if (isEdit && id) {
        const patch: PatchChristmasMarketDto = { ...dto };
        await serviceRef.current.update(id, patch);
        showSuccessMessage(toast, {
          title: 'Weihnachtsmarkt aktualisiert',
          description: 'Der Weihnachtsmarkt wurde erfolgreich aktualisiert.',
        });
      } else {
        await serviceRef.current.create(dto);
        showSuccessMessage(toast, {
          title: 'Weihnachtsmarkt erstellt',
          description: 'Der Weihnachtsmarkt wurde erfolgreich erstellt.',
        });
      }
      navigate('/christmas-markets');
    } catch (error) {
      showUserFriendlyError(error, toast, undefined, 'generic');
    } finally {
      setSaving(false);
    }
  };

  return {
    id,
    isEdit,
    navigate,
    userRole,
    isAdminOrSuperAdmin,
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
  };
}
