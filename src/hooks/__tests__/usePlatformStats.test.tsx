import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { usePlatformStats } from '../usePlatformStats';
import { BusinessStats, CuratedSpotStats, EventStats, NewsStats } from '@/models/platform-stats';

const mockGetBusinessStats = vi.fn();
const mockGetCuratedSpotStats = vi.fn();
const mockGetEventStats = vi.fn();
const mockGetNewsStats = vi.fn();

vi.mock('@/services/businessService', () => ({
  useBusinessService: () => ({ getBusinessStats: mockGetBusinessStats }),
}));

vi.mock('@/services/curatedSpotService', () => ({
  useCuratedSpotService: () => ({ getCuratedSpotStats: mockGetCuratedSpotStats }),
}));

vi.mock('@/services/eventService', () => ({
  useEventService: () => ({ getEventStats: mockGetEventStats }),
}));

vi.mock('@/services/newsService', () => ({
  useNewsService: () => ({ getNewsStats: mockGetNewsStats }),
}));

describe('usePlatformStats', () => {
  const businessStats: BusinessStats = {
    total: 10,
    active: 8,
    pending: 1,
    inactive: 1,
    withAccount: 6,
  };
  const curatedSpotStats: CuratedSpotStats = {
    total: 15,
    active: 12,
    pending: 3,
    kidsSpots: 5,
    totalUserRatings: 20,
    averageAdminRating: 4.5,
    averageUserRating: 4.2,
  };
  const eventStats: EventStats = {
    total: 25,
    active: 22,
    pending: 3,
    totalFavorites: 75,
    averageFavorites: 3,
  };
  const newsStats: NewsStats = { total: 4, totalViews: 200, averageViews: 50 };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts all 4 stats requests in parallel on mount and populates each slot independently', async () => {
    let resolveBusinesses!: (value: BusinessStats) => void;
    let resolveCuratedSpots!: (value: CuratedSpotStats) => void;
    let resolveEvents!: (value: EventStats) => void;
    let resolveNews!: (value: NewsStats) => void;

    mockGetBusinessStats.mockReturnValue(
      new Promise<BusinessStats>(resolve => {
        resolveBusinesses = resolve;
      })
    );
    mockGetCuratedSpotStats.mockReturnValue(
      new Promise<CuratedSpotStats>(resolve => {
        resolveCuratedSpots = resolve;
      })
    );
    mockGetEventStats.mockReturnValue(
      new Promise<EventStats>(resolve => {
        resolveEvents = resolve;
      })
    );
    mockGetNewsStats.mockReturnValue(
      new Promise<NewsStats>(resolve => {
        resolveNews = resolve;
      })
    );

    const { result } = renderHook(() => usePlatformStats());

    expect(mockGetBusinessStats).toHaveBeenCalledTimes(1);
    expect(mockGetCuratedSpotStats).toHaveBeenCalledTimes(1);
    expect(mockGetEventStats).toHaveBeenCalledTimes(1);
    expect(mockGetNewsStats).toHaveBeenCalledTimes(1);
    expect(result.current.businesses.loading).toBe(true);
    expect(result.current.curatedSpots.loading).toBe(true);
    expect(result.current.events.loading).toBe(true);
    expect(result.current.news.loading).toBe(true);

    resolveBusinesses(businessStats);
    resolveCuratedSpots(curatedSpotStats);
    resolveEvents(eventStats);
    resolveNews(newsStats);

    await waitFor(() => {
      expect(result.current.businesses).toEqual({
        data: businessStats,
        loading: false,
        error: false,
      });
      expect(result.current.curatedSpots).toEqual({
        data: curatedSpotStats,
        loading: false,
        error: false,
      });
      expect(result.current.events).toEqual({ data: eventStats, loading: false, error: false });
      expect(result.current.news).toEqual({ data: newsStats, loading: false, error: false });
    });
  });

  it('isolates failing endpoints so healthy slots still resolve', async () => {
    mockGetBusinessStats.mockResolvedValue(businessStats);
    mockGetCuratedSpotStats.mockRejectedValue(new Error('missing composite index'));
    mockGetEventStats.mockResolvedValue(eventStats);
    mockGetNewsStats.mockRejectedValue(new Error('network error'));

    const { result } = renderHook(() => usePlatformStats());

    await waitFor(() => {
      expect(result.current.businesses).toEqual({
        data: businessStats,
        loading: false,
        error: false,
      });
      expect(result.current.curatedSpots).toEqual({ data: null, loading: false, error: true });
      expect(result.current.events).toEqual({ data: eventStats, loading: false, error: false });
      expect(result.current.news).toEqual({ data: null, loading: false, error: true });
    });
  });
});
