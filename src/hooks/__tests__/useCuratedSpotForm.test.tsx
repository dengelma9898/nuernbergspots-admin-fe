import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { useCuratedSpotForm } from '@/hooks/useCuratedSpotForm';
import type { LocationResult } from '@/components/ui/LocationSearch';
import type { CuratedSpot } from '@/models/curated-spot';

const mockNavigate = vi.fn();
const mockGetAdmin = vi.fn();
const mockCreate = vi.fn();
const mockPatch = vi.fn();
const mockToastError = vi.fn();

vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate,
}));

vi.mock('@/services/curatedSpotService', () => ({
  useCuratedSpotService: () => ({
    getAdmin: mockGetAdmin,
    create: mockCreate,
    patch: mockPatch,
    uploadImages: vi.fn(),
    uploadVideo: vi.fn(),
  }),
}));

vi.mock('@/services/spotKeywordService', () => ({
  useSpotKeywordService: () => ({
    getById: vi.fn(),
    suggest: vi.fn().mockResolvedValue([]),
  }),
}));

vi.mock('@/services/userService', () => ({
  useUserService: () => ({
    getUserProfile: vi.fn().mockResolvedValue({ userType: 'admin' }),
  }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ getUserId: () => 'admin-id' }),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: (...args: unknown[]) => mockToastError(...args) },
}));

vi.mock('@/utils/errorUtils', () => ({
  showUserFriendlyError: vi.fn(),
  showSuccessMessage: vi.fn(),
}));

const baseSpot: CuratedSpot = {
  id: 'spot-1',
  name: 'Spielplatz',
  nameLower: 'spielplatz',
  descriptionMarkdown: 'Beschreibung',
  imageUrls: ['https://img/1.jpg'],
  keywordIds: [],
  address: {
    street: 'Hauptstraße',
    houseNumber: '1',
    postalCode: '90403',
    city: 'Nürnberg',
    latitude: 49.45,
    longitude: 11.08,
  },
  videoUrl: null,
  instagramUrl: null,
  websiteUrl: 'https://beispiel.de',
  kidsProfile: {
    locationType: 'OUTDOOR',
    suitableForToddlers: true,
    suitableForSchoolKids: false,
    isFree: true,
    isBadWeatherTip: false,
    equipmentTags: ['STROLLER_FRIENDLY'],
  },
  isKidsSpot: true,
  kidsNotificationSentAt: '2026-10-31T10:00:00.000Z',
  status: 'ACTIVE',
  isDeleted: false,
  createdAt: '2024-01-01',
  updatedAt: '2024-01-01',
  createdByUserId: null,
};

const createWrapper = (path: string, routePath: string) =>
  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routePath} element={<>{children}</>} />
        </Routes>
      </MemoryRouter>
    );
  };

const submitEvent = { preventDefault: vi.fn() } as unknown as React.FormEvent;

async function renderLoaded(variant: 'kids' | 'curated', spot: CuratedSpot = baseSpot) {
  mockGetAdmin.mockResolvedValue(spot);
  const rendered = renderHook(() => useCuratedSpotForm(variant), {
    wrapper: createWrapper(`/${variant}/spot-1/edit`, `/${variant}/:id/edit`),
  });
  await waitFor(() => {
    expect(rendered.result.current.loadingSpot).toBe(false);
    expect(rendered.result.current.isAdminOrSuperAdmin).toBe(true);
  });
  return rendered;
}

describe('useCuratedSpotForm – Kids-Variante', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPatch.mockResolvedValue(baseSpot);
    mockCreate.mockResolvedValue({ ...baseSpot, id: 'new-1' });
  });

  it('befüllt Kids-Profil und Website beim Laden vor', async () => {
    const { result } = await renderLoaded('kids');

    expect(result.current.basePath).toBe('/kids-spots');
    expect(result.current.websiteUrl).toBe('https://beispiel.de');
    expect(result.current.kidsEnabled).toBe(true);
    expect(result.current.kidsLocationType).toBe('OUTDOOR');
    expect(result.current.suitableForToddlers).toBe(true);
    expect(result.current.suitableForSchoolKids).toBe(false);
    expect(result.current.kidsIsFree).toBe(true);
    expect(result.current.kidsEquipmentTags).toEqual(['STROLLER_FRIENDLY']);
    expect(result.current.kidsNotificationSentAt).toBe('2026-10-31T10:00:00.000Z');
  });

  it('verwirft unbekannte Ausstattungs-Tags beim Laden', async () => {
    const spot = {
      ...baseSpot,
      kidsProfile: {
        ...baseSpot.kidsProfile!,
        equipmentTags: ['STROLLER_FRIENDLY', 'UNKNOWN_TAG'],
      },
    } as unknown as CuratedSpot;
    const { result } = await renderLoaded('kids', spot);

    expect(result.current.kidsEquipmentTags).toEqual(['STROLLER_FRIENDLY']);
  });

  it('qualifiziert einen Spot ohne Profil mit aktivem Schalter und Standardwerten', async () => {
    const { result } = await renderLoaded('kids', {
      ...baseSpot,
      kidsProfile: null,
      isKidsSpot: false,
      websiteUrl: null,
      kidsNotificationSentAt: null,
    });

    expect(result.current.kidsEnabled).toBe(true);
    expect(result.current.kidsLocationType).toBe('INDOOR');
    expect(result.current.suitableForToddlers).toBe(false);
    expect(result.current.suitableForSchoolKids).toBe(false);
    expect(result.current.websiteUrl).toBe('');
  });

  it('sendet beim PATCH Profil und Website, aber nie isKidsSpot/kidsNotificationSentAt', async () => {
    const { result } = await renderLoaded('kids');

    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockPatch).toHaveBeenCalledTimes(1);
    const body = mockPatch.mock.calls[0][1];
    expect(body.kidsProfile).toEqual({
      locationType: 'OUTDOOR',
      suitableForToddlers: true,
      suitableForSchoolKids: false,
      isFree: true,
      isBadWeatherTip: false,
      equipmentTags: ['STROLLER_FRIENDLY'],
    });
    expect(body.websiteUrl).toBe('https://beispiel.de');
    expect(body).not.toHaveProperty('isKidsSpot');
    expect(body).not.toHaveProperty('kidsNotificationSentAt');
  });

  it('sendet kidsProfile: null und navigiert zur Liste, wenn der Schalter aus ist', async () => {
    const { result } = await renderLoaded('kids');

    act(() => {
      result.current.setKidsEnabled(false);
    });
    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockPatch.mock.calls[0][1].kidsProfile).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/kids-spots');
  });

  it('normalisiert leere Website im PATCH auf null', async () => {
    const { result } = await renderLoaded('kids');

    act(() => {
      result.current.setWebsiteUrl('   ');
    });
    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockPatch.mock.calls[0][1].websiteUrl).toBeNull();
  });

  it('blockiert das Speichern, wenn keine Altersgruppe aktiv ist', async () => {
    const { result } = await renderLoaded('kids');

    act(() => {
      result.current.setSuitableForToddlers(false);
      result.current.setSuitableForSchoolKids(false);
    });
    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockPatch).not.toHaveBeenCalled();
    expect(mockToastError).toHaveBeenCalledWith(
      'Bitte mindestens eine Altersgruppe auswählen (Kleinkind oder Schulkind).'
    );
  });

  it('blockiert das Speichern bei ungültiger Website-URL', async () => {
    const { result } = await renderLoaded('kids');

    act(() => {
      result.current.setWebsiteUrl('ftp://keine-website');
    });
    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockPatch).not.toHaveBeenCalled();
    expect(mockToastError).toHaveBeenCalledWith('Website-URL ist ungültig.');
  });

  it('schaltet Ausstattungs-Tags exakt an und ab', async () => {
    const { result } = await renderLoaded('kids');

    act(() => {
      result.current.toggleKidsEquipmentTag('PLAY_AREA');
    });
    expect(result.current.kidsEquipmentTags).toEqual(['STROLLER_FRIENDLY', 'PLAY_AREA']);

    act(() => {
      result.current.toggleKidsEquipmentTag('STROLLER_FRIENDLY');
    });
    expect(result.current.kidsEquipmentTags).toEqual(['PLAY_AREA']);
  });

  it('sendet beim Anlegen das vollständige Profil und navigiert zur Kids-Bearbeitung', async () => {
    const { result } = renderHook(() => useCuratedSpotForm('kids'), {
      wrapper: createWrapper('/kids-spots/new', '/kids-spots/new'),
    });
    await waitFor(() => expect(result.current.isAdminOrSuperAdmin).toBe(true));

    act(() => {
      result.current.setName('Neuer Spot');
      result.current.setDescriptionMarkdown('Text');
      result.current.handleLocationSelect({
        address: {
          street: 'Hauptstraße',
          houseNumber: '1',
          postalCode: '90403',
          city: 'Nürnberg',
        },
        position: { lat: 49.45, lng: 11.08 },
      } as LocationResult);
      result.current.setSuitableForSchoolKids(true);
    });
    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockCreate).toHaveBeenCalledTimes(1);
    const dto = mockCreate.mock.calls[0][0];
    expect(dto.kidsProfile).toMatchObject({ suitableForSchoolKids: true, equipmentTags: [] });
    expect(dto).not.toHaveProperty('websiteUrl');
    expect(dto).not.toHaveProperty('isKidsSpot');
    expect(mockNavigate).toHaveBeenCalledWith('/kids-spots/new-1/edit');
  });
});

describe('useCuratedSpotForm – normale Variante', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPatch.mockResolvedValue(baseSpot);
  });

  it('sendet kidsProfile und websiteUrl nie (Profil bleibt unverändert)', async () => {
    const { result } = await renderLoaded('curated');

    expect(result.current.basePath).toBe('/curated-spots');

    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockPatch).toHaveBeenCalledTimes(1);
    const body = mockPatch.mock.calls[0][1];
    expect(body).not.toHaveProperty('kidsProfile');
    expect(body).not.toHaveProperty('websiteUrl');
  });
});
