import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { DashboardPlatformStats, formatStatAverage } from '../DashboardPlatformStats';

describe('DashboardPlatformStats', () => {
  it('formats nullable averages cleanly', () => {
    expect(formatStatAverage(null)).toBe('–');
    expect(formatStatAverage(undefined)).toBe('–');
    expect(formatStatAverage(4.25)).toBe('4,3');
    expect(formatStatAverage(4)).toBe('4,0');
  });

  it('renders loading skeletons while requests are in flight', () => {
    render(
      <DashboardPlatformStats
        businesses={{ data: null, loading: true, error: false }}
        curatedSpots={{ data: null, loading: true, error: false }}
        events={{ data: null, loading: true, error: false }}
        news={{ data: null, loading: true, error: false }}
      />
    );

    expect(screen.getByRole('heading', { name: 'Plattform-Kennzahlen' })).toBeTruthy();
    expect(document.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('renders formatted metrics and dash fallback for null averages', () => {
    render(
      <DashboardPlatformStats
        businesses={{
          data: { total: 10, active: 8, pending: 1, inactive: 1, withAccount: 6 },
          loading: false,
          error: false,
        }}
        curatedSpots={{
          data: {
            total: 5,
            active: 4,
            pending: 1,
            kidsSpots: 2,
            totalUserRatings: 0,
            averageAdminRating: null,
            averageUserRating: null,
          },
          loading: false,
          error: false,
        }}
        events={{
          data: { total: 12, active: 10, pending: 2, totalFavorites: 35, averageFavorites: 3.5 },
          loading: false,
          error: false,
        }}
        news={{
          data: { total: 3, totalViews: 90, averageViews: 30 },
          loading: false,
          error: false,
        }}
      />
    );

    expect(screen.getByText('aktiv von 10')).toBeTruthy();
    expect(screen.getByText('aktiv von 5')).toBeTruthy();
    expect(screen.getAllByText('–')).toHaveLength(2);
    expect(screen.getByText('3,5')).toBeTruthy();
    expect(screen.getByText('30,0')).toBeTruthy();
  });

  it('renders fallback only for failed cards while keeping healthy cards visible', () => {
    render(
      <DashboardPlatformStats
        businesses={{ data: null, loading: false, error: true }}
        curatedSpots={{ data: null, loading: false, error: true }}
        events={{
          data: { total: 4, active: 4, pending: 0, totalFavorites: 12, averageFavorites: 3 },
          loading: false,
          error: false,
        }}
        news={{
          data: { total: 2, totalViews: 50, averageViews: 25 },
          loading: false,
          error: false,
        }}
      />
    );

    expect(screen.getAllByText('–')).toHaveLength(2);
    expect(screen.getAllByText('Statistiken derzeit nicht verfügbar')).toHaveLength(2);
    expect(screen.getByText('50')).toBeTruthy();
  });
});
