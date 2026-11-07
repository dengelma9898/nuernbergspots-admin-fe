import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ChristmasMarketList } from '../ChristmasMarketList';

import type { ChristmasMarket } from '@/models/christmas-market';

const mockNavigate = vi.fn();
const mockGetAll = vi.fn();
const mockRemove = vi.fn();
const mockGetFlag = vi.fn();
const mockUpdateFlag = vi.fn();
const mockGetUserProfile = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('@/services/christmasMarketService', () => ({
  useChristmasMarketService: () => ({ getAll: mockGetAll, remove: mockRemove }),
}));

vi.mock('@/services/featureFlagService', () => ({
  useFeatureFlagService: () => ({ getFlag: mockGetFlag, updateFlag: mockUpdateFlag }),
}));

vi.mock('@/services/userService', () => ({
  useUserService: () => ({ getUserProfile: mockGetUserProfile }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ getUserId: () => 'admin-id' }),
}));

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

vi.mock('@/utils/errorUtils', () => ({
  showUserFriendlyError: vi.fn(),
  showSuccessMessage: vi.fn(),
}));

function makeMarket(overrides: Partial<ChristmasMarket>): ChristmasMarket {
  return {
    id: 'm1',
    name: 'Christkindlesmarkt',
    city: 'Nürnberg',
    place: 'Hauptmarkt',
    description: 'Beschreibung',
    periodLabel: '28. Nov – 24. Dez',
    openingHoursLabel: 'täglich 10–21 Uhr',
    startDate: '2020-11-28',
    endDate: '2099-12-24',
    latitude: 49.4543,
    longitude: 11.0775,
    imageUrl: null,
    highlights: ['Christkind'],
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
    ...overrides,
  };
}

describe('ChristmasMarketList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserProfile.mockResolvedValue({ userType: 'admin' });
    mockGetFlag.mockResolvedValue({ key: 'christmas-markets', isEnabled: true });
    mockUpdateFlag.mockResolvedValue({ key: 'christmas-markets', isEnabled: false });
    mockRemove.mockResolvedValue(undefined);
  });

  it('rendert Märkte mit Status, Highlights und Feature-Schalter', async () => {
    mockGetAll.mockResolvedValue([makeMarket({})]);

    render(<ChristmasMarketList />);

    await waitFor(() => expect(screen.getByText('Christkindlesmarkt')).toBeTruthy());
    expect(screen.getByText('läuft')).toBeTruthy();
    expect(screen.getByText('Christkind')).toBeTruthy();
    expect(screen.getByText(/Nürnberg · Hauptmarkt/)).toBeTruthy();
    expect(screen.getByLabelText('Weihnachtsmärkte in der App anzeigen')).toBeTruthy();
    expect(mockGetFlag).toHaveBeenCalledWith('christmas-markets');
  });

  it('zeigt den Empty-State ohne Märkte', async () => {
    mockGetAll.mockResolvedValue([]);

    render(<ChristmasMarketList />);

    await waitFor(() => expect(screen.getByText('Keine Weihnachtsmärkte')).toBeTruthy());
    expect(screen.getByRole('button', { name: /Weihnachtsmarkt erstellen/ })).toBeTruthy();
  });

  it('zeigt einen Fehlerzustand statt einer leeren Seite', async () => {
    mockGetAll.mockRejectedValue(new Error('boom'));

    render(<ChristmasMarketList />);

    await waitFor(() =>
      expect(screen.getByText('Weihnachtsmärkte konnten nicht geladen werden')).toBeTruthy()
    );
    expect(screen.getByRole('button', { name: /Erneut laden/ })).toBeTruthy();
  });

  it('navigiert zu Neu und Bearbeiten', async () => {
    mockGetAll.mockResolvedValue([makeMarket({})]);

    render(<ChristmasMarketList />);

    await waitFor(() => expect(screen.getByText('Christkindlesmarkt')).toBeTruthy());
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: /Neuer Weihnachtsmarkt/ }) as HTMLButtonElement)
          .disabled
      ).toBe(false)
    );

    fireEvent.click(screen.getByRole('button', { name: /Neuer Weihnachtsmarkt/ }));
    expect(mockNavigate).toHaveBeenCalledWith('/christmas-markets/new');

    fireEvent.click(screen.getByRole('button', { name: /Bearbeiten/ }));
    expect(mockNavigate).toHaveBeenCalledWith('/christmas-markets/m1/edit');
  });

  it('löscht einen Markt nach Bestätigung', async () => {
    mockGetAll.mockResolvedValue([makeMarket({})]);
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<ChristmasMarketList />);

    await waitFor(() => expect(screen.getByText('Christkindlesmarkt')).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: /Löschen/ }));

    await waitFor(() => expect(mockRemove).toHaveBeenCalledWith('m1'));
  });
});
