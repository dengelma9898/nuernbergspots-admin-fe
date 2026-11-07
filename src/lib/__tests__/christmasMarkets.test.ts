import { describe, expect, it } from 'vitest';

import {
  getChristmasMarketStatus,
  getChristmasMarketStatusLabel,
  toDateOnly,
} from '@/lib/christmasMarkets';

const now = new Date('2026-12-10T12:00:00');

describe('christmasMarkets', () => {
  it('erkennt laufende Märkte', () => {
    expect(getChristmasMarketStatus({ startDate: '2026-11-28', endDate: '2026-12-24' }, now)).toBe(
      'running'
    );
    expect(
      getChristmasMarketStatusLabel({ startDate: '2026-11-28', endDate: '2026-12-24' }, now)
    ).toBe('läuft');
  });

  it('erkennt kommende Märkte mit Startdatum im Label', () => {
    expect(getChristmasMarketStatus({ startDate: '2026-12-20', endDate: '2026-12-24' }, now)).toBe(
      'upcoming'
    );
    expect(
      getChristmasMarketStatusLabel({ startDate: '2026-12-20', endDate: '2026-12-24' }, now)
    ).toMatch(/^ab /);
  });

  it('erkennt beendete Märkte', () => {
    expect(getChristmasMarketStatus({ startDate: '2026-11-01', endDate: '2026-12-01' }, now)).toBe(
      'ended'
    );
  });

  it('liefert unknown ohne Daten und bei ungültigen Daten', () => {
    expect(getChristmasMarketStatus({}, now)).toBe('unknown');
    expect(getChristmasMarketStatus({ startDate: 'kaputt', endDate: null }, now)).toBe('unknown');
  });

  it('toDateOnly schneidet Zeitstempel ab und lehnt Ungültiges ab', () => {
    expect(toDateOnly('2026-11-28T10:00:00.000Z')).toBe('2026-11-28');
    expect(toDateOnly('28.11.2026')).toBeNull();
    expect(toDateOnly(undefined)).toBeNull();
  });
});
