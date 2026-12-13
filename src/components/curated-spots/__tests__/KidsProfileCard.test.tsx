import { fireEvent, render, screen } from '@testing-library/react';

import { KidsProfileCard, type KidsProfileCardProps } from '../KidsProfileCard';

function renderCard(overrides: Partial<KidsProfileCardProps> = {}) {
  const props: KidsProfileCardProps = {
    isEdit: true,
    disabled: false,
    status: 'ACTIVE',
    imageCount: 1,
    kidsEnabled: true,
    setKidsEnabled: vi.fn(),
    kidsLocationType: 'INDOOR',
    setKidsLocationType: vi.fn(),
    suitableForToddlers: false,
    setSuitableForToddlers: vi.fn(),
    suitableForSchoolKids: false,
    setSuitableForSchoolKids: vi.fn(),
    kidsIsFree: false,
    setKidsIsFree: vi.fn(),
    kidsIsBadWeatherTip: false,
    setKidsIsBadWeatherTip: vi.fn(),
    kidsEquipmentTags: [],
    toggleKidsEquipmentTag: vi.fn(),
    kidsNotificationSentAt: null,
    ...overrides,
  };
  render(<KidsProfileCard {...props} />);
  return props;
}

describe('KidsProfileCard', () => {
  it('rendert alle festen Ausstattungs-Tags ohne Freitextfeld', () => {
    renderCard();

    expect(screen.getByText('Wickelmöglichkeit vorhanden')).toBeTruthy();
    expect(screen.getByText('Kinderwagenfreundlich')).toBeTruthy();
    expect(screen.getByText('Stillmöglichkeit vorhanden')).toBeTruthy();
    expect(screen.getByText('Spielecke / Spielmöglichkeit')).toBeTruthy();
    expect(screen.getByText('Kinderstühle vorhanden')).toBeTruthy();
    expect(screen.getByText('Stufenloser Zugang')).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('zeigt die Hilfetexte zu Kostenlos und Schlechtwetter-Tipp', () => {
    renderCard();

    expect(screen.getByText(/Eintritt für alle frei \(Kinder und Begleitpersonen\)/)).toBeTruthy();
    expect(screen.getByText(/auch ein überdachter Outdoor-Spot/)).toBeTruthy();
  });

  it('löst den Tag-Toggle aus', () => {
    const props = renderCard();

    fireEvent.click(screen.getByText('Stufenloser Zugang'));
    expect(props.toggleKidsEquipmentTag).toHaveBeenCalledWith('STEP_FREE_ACCESS');
  });

  it('zeigt den Aktivierungs-Schalter nur im Bearbeiten-Modus', () => {
    renderCard({ isEdit: false });
    expect(screen.queryByLabelText('Als Kids-Spot führen')).toBeNull();
  });

  it('deaktiviert die Profilfelder und erklärt es, wenn der Schalter aus ist', () => {
    renderCard({ kidsEnabled: false });

    expect(screen.getByText(/Dieser Spot ist kein Kids-Spot/)).toBeTruthy();
    expect((screen.getByLabelText('Kleinkind (0–5 Jahre)') as HTMLButtonElement).disabled).toBe(
      true
    );
  });

  it('weist auf fehlende Kids-Sichtbarkeit hin', () => {
    renderCard({ status: 'PENDING', imageCount: 0 });

    expect(screen.getByText('Noch nicht in der Kids-Ansicht sichtbar')).toBeTruthy();
    expect(screen.getByText(/Status nicht aktiv, Foto fehlt/)).toBeTruthy();
  });

  it('zeigt keinen Sichtbarkeitshinweis bei ACTIVE mit Foto', () => {
    renderCard();
    expect(screen.queryByText('Noch nicht in der Kids-Ansicht sichtbar')).toBeNull();
  });

  it('zeigt den Hinweis zur bereits gesendeten Push', () => {
    renderCard({ kidsNotificationSentAt: '2026-10-31T10:00:00.000Z' });
    expect(screen.getByText(/Push wurde am .* gesendet/)).toBeTruthy();
  });
});
