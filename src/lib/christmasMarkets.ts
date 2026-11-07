import type { ChristmasMarket } from '@/models/christmas-market';

export type ChristmasMarketStatus = 'running' | 'upcoming' | 'ended' | 'unknown';

/** Nur das Kalenderdatum (YYYY-MM-DD) eines ISO-Werts; null bei ungültigen Werten. */
export function toDateOnly(value: string | null | undefined): string | null {
  if (!value) return null;
  const dateOnly = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return null;
  const parsed = new Date(`${dateOnly}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : dateOnly;
}

function todayDateOnly(now: Date): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getChristmasMarketStatus(
  market: Pick<ChristmasMarket, 'startDate' | 'endDate'>,
  now: Date = new Date()
): ChristmasMarketStatus {
  const start = toDateOnly(market.startDate);
  const end = toDateOnly(market.endDate);
  if (!start && !end) return 'unknown';
  const today = todayDateOnly(now);
  if (end && today > end) return 'ended';
  if (start && today < start) return 'upcoming';
  return 'running';
}

export function formatChristmasMarketDate(value: string | null | undefined): string | null {
  const dateOnly = toDateOnly(value);
  if (!dateOnly) return null;
  return new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium' }).format(
    new Date(`${dateOnly}T00:00:00`)
  );
}

export const CHRISTMAS_MARKET_STATUS_LABELS: Record<ChristmasMarketStatus, string> = {
  running: 'läuft',
  upcoming: 'ab …',
  ended: 'beendet',
  unknown: 'ohne Zeitraum',
};

export function getChristmasMarketStatusLabel(
  market: Pick<ChristmasMarket, 'startDate' | 'endDate'>,
  now: Date = new Date()
): string {
  const status = getChristmasMarketStatus(market, now);
  if (status === 'upcoming') {
    const formatted = formatChristmasMarketDate(market.startDate);
    return formatted ? `ab ${formatted}` : 'ab …';
  }
  return CHRISTMAS_MARKET_STATUS_LABELS[status];
}
