import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import {
  useChristmasMarketForm,
  validateChristmasMarketForm,
  type ChristmasMarketFormValues,
} from '@/hooks/useChristmasMarketForm';
import type { ChristmasMarket } from '@/models/christmas-market';

const mockNavigate = vi.fn();
const mockGetById = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();

vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate,
}));

vi.mock('@/services/christmasMarketService', () => ({
  useChristmasMarketService: () => ({
    getById: mockGetById,
    create: mockCreate,
    update: mockUpdate,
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
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/utils/errorUtils', () => ({
  showUserFriendlyError: vi.fn(),
  showSuccessMessage: vi.fn(),
}));

const validValues: ChristmasMarketFormValues = {
  name: 'Christkindlesmarkt',
  city: 'Nürnberg',
  place: 'Hauptmarkt',
  description: 'Beschreibung',
  periodLabel: '28. Nov – 24. Dez',
  openingHoursLabel: 'täglich 10–21 Uhr',
  startDate: '2026-11-28',
  endDate: '2026-12-24',
  latitude: '49.4543',
  longitude: '11.0775',
  imageUrl: '',
  highlights: [],
};

const submitEvent = { preventDefault: vi.fn() } as unknown as React.FormEvent;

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

describe('validateChristmasMarketForm', () => {
  it('akzeptiert gültige Werte', () => {
    expect(validateChristmasMarketForm(validValues)).toEqual([]);
  });

  it('verlangt Pflichtfelder', () => {
    const errors = validateChristmasMarketForm({
      ...validValues,
      name: ' ',
      city: '',
      place: '',
      periodLabel: '',
      openingHoursLabel: '',
    });
    expect(errors).toHaveLength(5);
  });

  it('lehnt Enddatum vor Startdatum ab', () => {
    expect(validateChristmasMarketForm({ ...validValues, endDate: '2026-11-01' })).toContain(
      'Das Enddatum darf nicht vor dem Startdatum liegen.'
    );
  });

  it('lehnt ungültige Koordinaten und Bild-URLs ab', () => {
    expect(validateChristmasMarketForm({ ...validValues, latitude: '91' }).join(' ')).toMatch(
      /Breitengrad/
    );
    expect(validateChristmasMarketForm({ ...validValues, longitude: 'abc' }).join(' ')).toMatch(
      /Längengrad/
    );
    expect(validateChristmasMarketForm({ ...validValues, imageUrl: 'ftp://x' }).join(' ')).toMatch(
      /Bild-URL/
    );
  });
});

describe('useChristmasMarketForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreate.mockResolvedValue({ id: 'new-1' });
    mockUpdate.mockResolvedValue({ id: 'm1' });
  });

  it('erstellt einen Markt mit Highlights und navigiert zur Liste', async () => {
    const { result } = renderHook(() => useChristmasMarketForm(), {
      wrapper: createWrapper('/christmas-markets/new', '/christmas-markets/new'),
    });
    await waitFor(() => expect(result.current.isAdminOrSuperAdmin).toBe(true));

    act(() => {
      result.current.setField('name', 'Christkindlesmarkt');
      result.current.setField('place', 'Hauptmarkt');
      result.current.setField('periodLabel', '28. Nov – 24. Dez');
      result.current.setField('openingHoursLabel', 'täglich 10–21 Uhr');
      result.current.setField('latitude', '49.4543');
      result.current.setField('longitude', '11.0775');
      result.current.setHighlightInput('Christkind');
    });
    act(() => {
      result.current.addHighlight();
    });
    expect(result.current.values.highlights).toEqual(['Christkind']);

    act(() => {
      result.current.addHighlight();
      result.current.removeHighlight('Christkind');
    });
    expect(result.current.values.highlights).toEqual([]);

    act(() => {
      result.current.setHighlightInput('Lebkuchen');
    });
    act(() => {
      result.current.addHighlight();
    });

    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate.mock.calls[0][0]).toMatchObject({
      name: 'Christkindlesmarkt',
      city: 'Nürnberg',
      latitude: 49.4543,
      longitude: 11.0775,
      highlights: ['Lebkuchen'],
    });
    expect(mockNavigate).toHaveBeenCalledWith('/christmas-markets');
  });

  it('blockiert das Speichern bei Enddatum vor Startdatum', async () => {
    const { result } = renderHook(() => useChristmasMarketForm(), {
      wrapper: createWrapper('/christmas-markets/new', '/christmas-markets/new'),
    });
    await waitFor(() => expect(result.current.isAdminOrSuperAdmin).toBe(true));

    act(() => {
      result.current.setField('name', 'Markt');
      result.current.setField('place', 'Hauptmarkt');
      result.current.setField('periodLabel', 'Zeitraum');
      result.current.setField('openingHoursLabel', '10–21 Uhr');
      result.current.setField('latitude', '49.45');
      result.current.setField('longitude', '11.07');
      result.current.setField('startDate', '2026-12-10');
      result.current.setField('endDate', '2026-12-01');
    });

    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });

    expect(mockCreate).not.toHaveBeenCalled();
    expect(result.current.validationErrors).toContain(
      'Das Enddatum darf nicht vor dem Startdatum liegen.'
    );
  });

  it('befüllt das Formular beim Bearbeiten und sendet ein Patch', async () => {
    const market: ChristmasMarket = {
      id: 'm1',
      name: 'Christkindlesmarkt',
      city: 'Nürnberg',
      place: 'Hauptmarkt',
      description: 'Beschreibung',
      periodLabel: '28. Nov – 24. Dez',
      openingHoursLabel: 'täglich 10–21 Uhr',
      startDate: '2026-11-28T00:00:00.000Z',
      endDate: '2026-12-24',
      latitude: 49.4543,
      longitude: 11.0775,
      imageUrl: null,
      highlights: ['Christkind'],
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    };
    mockGetById.mockResolvedValue(market);

    const { result } = renderHook(() => useChristmasMarketForm(), {
      wrapper: createWrapper('/christmas-markets/m1/edit', '/christmas-markets/:id/edit'),
    });
    await waitFor(() => expect(result.current.loadingMarket).toBe(false));
    expect(result.current.values.name).toBe('Christkindlesmarkt');
    expect(result.current.values.startDate).toBe('2026-11-28');
    expect(result.current.values.highlights).toEqual(['Christkind']);

    await act(async () => {
      await result.current.handleSubmit(submitEvent);
    });
    expect(mockUpdate).toHaveBeenCalledWith(
      'm1',
      expect.objectContaining({ name: 'Christkindlesmarkt' })
    );
    expect(mockNavigate).toHaveBeenCalledWith('/christmas-markets');
  });
});
