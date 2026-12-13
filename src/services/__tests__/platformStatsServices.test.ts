import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useUserService } from '../userService';
import { useBusinessService } from '../businessService';
import { useCuratedSpotService } from '../curatedSpotService';
import { useEventService } from '../eventService';
import { useNewsService } from '../newsService';
import { useApi } from '../../lib/api';

vi.mock('../../lib/api', async () => ({
  ...(await vi.importActual('../../lib/api')),
  useApi: vi.fn(),
}));

describe('Platform Stats API Services', () => {
  const mockGetData = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useApi).mockReturnValue({ getData: mockGetData } as never);
  });

  it('userService.getUsersCount calls GET /users/count and unwraps count', async () => {
    mockGetData.mockResolvedValue({ count: 314 });
    const { result } = renderHook(() => useUserService());
    const count = await result.current.getUsersCount();
    expect(mockGetData).toHaveBeenCalledWith('/users/count');
    expect(count).toBe(314);
  });

  it('businessService.getBusinessStats calls GET /businesses/stats', async () => {
    const stats = { total: 10, active: 7, pending: 2, inactive: 1, withAccount: 6 };
    mockGetData.mockResolvedValue(stats);
    const { result } = renderHook(() => useBusinessService());
    const response = await result.current.getBusinessStats();
    expect(mockGetData).toHaveBeenCalledWith('/businesses/stats');
    expect(response).toEqual(stats);
  });

  it('curatedSpotService.getCuratedSpotStats calls GET /curated-spots/stats', async () => {
    const stats = {
      total: 12,
      active: 10,
      pending: 2,
      kidsSpots: 4,
      totalUserRatings: 22,
      averageAdminRating: 4.5,
      averageUserRating: 4.1,
    };
    mockGetData.mockResolvedValue(stats);
    const { result } = renderHook(() => useCuratedSpotService());
    const response = await result.current.getCuratedSpotStats();
    expect(mockGetData).toHaveBeenCalledWith('/curated-spots/stats');
    expect(response).toEqual(stats);
  });

  it('eventService.getEventStats calls GET /events/stats', async () => {
    const stats = { total: 25, active: 22, pending: 3, totalFavorites: 90, averageFavorites: 3.6 };
    mockGetData.mockResolvedValue(stats);
    const { result } = renderHook(() => useEventService());
    const response = await result.current.getEventStats();
    expect(mockGetData).toHaveBeenCalledWith('/events/stats');
    expect(response).toEqual(stats);
  });

  it('newsService.getNewsStats calls GET /news/stats', async () => {
    const stats = { total: 5, totalViews: 150, averageViews: 30 };
    mockGetData.mockResolvedValue(stats);
    const { result } = renderHook(() => useNewsService());
    const response = await result.current.getNewsStats();
    expect(mockGetData).toHaveBeenCalledWith('/news/stats');
    expect(response).toEqual(stats);
  });
});
