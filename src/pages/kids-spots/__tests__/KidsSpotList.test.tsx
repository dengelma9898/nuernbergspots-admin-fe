import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { KidsSpotList } from '../KidsSpotList';

import type { CuratedSpot } from '@/models/curated-spot';

const mockNavigate = vi.fn();
const mockListAdmin = vi.fn();
const mockPatch = vi.fn();
const mockGetUserProfile = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('@/services/curatedSpotService', () => ({
  useCuratedSpotService: () => ({
    listAdmin: mockListAdmin,
    patch: mockPatch,
    delete: vi.fn(),
  }),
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

function makeSpot(overrides: Partial<CuratedSpot>): CuratedSpot {
  return {
    id: 's1',
    name: 'Spot',
    nameLower: 'spot',
    descriptionMarkdown: 'Beschreibung',
    imageUrls: ['https://img/1.jpg'],
    keywordIds: [],
    address: {
      street: 'Hauptstraße',
      houseNumber: '10',
      postalCode: '90403',
      city: 'Nürnberg',
      latitude: 49.448,
      longitude: 11.079,
    },
    videoUrl: null,
    instagramUrl: null,
    websiteUrl: null,
    kidsProfile: null,
    isKidsSpot: false,
    kidsNotificationSentAt: null,
    status: 'ACTIVE',
    isDeleted: false,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    createdByUserId: null,
    ...overrides,
  };
}

const kidsProfile = {
  locationType: 'BOTH' as const,
  suitableForToddlers: true,
  suitableForSchoolKids: false,
  isFree: true,
  isBadWeatherTip: true,
  equipmentTags: ['PLAY_AREA' as const],
};

describe('KidsSpotList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserProfile.mockResolvedValue({ userType: 'admin' });
  });

  it('zeigt nur Kids-Spots mit Badge und Profil-Details', async () => {
    mockListAdmin.mockResolvedValue([
      makeSpot({ id: 'k1', name: 'Tiergarten', kidsProfile, isKidsSpot: true }),
      makeSpot({ id: 'n1', name: 'Normales Café' }),
    ]);

    render(<KidsSpotList />);

    expect(screen.getByRole('heading', { name: /Kids-Spots/i })).toBeTruthy();
    await waitFor(() => expect(screen.getByText('Tiergarten')).toBeTruthy());

    expect(screen.getByText('Kids-Spot')).toBeTruthy();
    expect(screen.getByText('Beides (drinnen und draußen)')).toBeTruthy();
    expect(screen.getByText('Kleinkind')).toBeTruthy();
    expect(screen.queryByText('Schulkind')).toBeNull();
    expect(screen.getByText('Kostenlos')).toBeTruthy();
    expect(screen.getByText('Schlechtwetter-Tipp')).toBeTruthy();
    expect(screen.getByText('Spielecke / Spielmöglichkeit')).toBeTruthy();
    // Nicht-Kids-Spot erscheint nicht als Karte (nur als Qualifizierungs-Option)
    expect(screen.queryByText('Normales Café')).toBeNull();
    expect(screen.queryByText(/Noch nicht in Kids-Ansicht sichtbar/)).toBeNull();
  });

  it('weist PENDING und fehlendes Foto als nicht sichtbar aus', async () => {
    mockListAdmin.mockResolvedValue([
      makeSpot({
        id: 'k1',
        name: 'Ohne Foto',
        kidsProfile,
        isKidsSpot: true,
        imageUrls: [],
        status: 'PENDING',
      }),
    ]);

    render(<KidsSpotList />);

    await waitFor(() =>
      expect(
        screen.getByText(/Noch nicht in Kids-Ansicht sichtbar:.*Status nicht aktiv, Foto fehlt/)
      ).toBeTruthy()
    );
    expect(screen.getByRole('button', { name: /Freigeben/ })).toBeTruthy();
  });

  it('zeigt Empty-State, wenn es keine Kids-Spots gibt', async () => {
    mockListAdmin.mockResolvedValue([makeSpot({ id: 'n1', name: 'Normales Café' })]);

    render(<KidsSpotList />);

    await waitFor(() => expect(screen.getByText('Keine Kids-Spots')).toBeTruthy());
    expect(screen.getByRole('button', { name: /Kids-Spot erstellen/ })).toBeTruthy();
  });

  it('zeigt eine Fehlermeldung statt einer leeren Seite, wenn das Laden fehlschlägt', async () => {
    mockListAdmin.mockRejectedValue(new Error('boom'));

    render(<KidsSpotList />);

    await waitFor(() =>
      expect(screen.getByText('Kids-Spots konnten nicht geladen werden')).toBeTruthy()
    );
    expect(screen.getByRole('button', { name: /Erneut laden/ })).toBeTruthy();
  });

  it('navigiert zu den Kids-Routen für Neu und Bearbeiten', async () => {
    mockListAdmin.mockResolvedValue([
      makeSpot({ id: 'k1', name: 'Tiergarten', kidsProfile, isKidsSpot: true }),
    ]);

    render(<KidsSpotList />);

    await waitFor(() => expect(screen.getByText('Tiergarten')).toBeTruthy());
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: /Neuer Kids-Spot/ }) as HTMLButtonElement).disabled
      ).toBe(false)
    );

    fireEvent.click(screen.getByRole('button', { name: /Neuer Kids-Spot/ }));
    expect(mockNavigate).toHaveBeenCalledWith('/kids-spots/new');

    fireEvent.click(screen.getByRole('button', { name: /Bearbeiten/ }));
    expect(mockNavigate).toHaveBeenCalledWith('/kids-spots/k1/edit');
  });
});
