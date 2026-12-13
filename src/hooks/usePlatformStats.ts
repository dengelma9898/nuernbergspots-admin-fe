import { useCallback, useEffect, useRef, useState } from 'react';
import { useBusinessService } from '@/services/businessService';
import { useCuratedSpotService } from '@/services/curatedSpotService';
import { useEventService } from '@/services/eventService';
import { useNewsService } from '@/services/newsService';
import { BusinessStats, CuratedSpotStats, EventStats, NewsStats } from '@/models/platform-stats';

export interface PlatformStatSlot<T> {
  data: T | null;
  loading: boolean;
  error: boolean;
}

export interface PlatformStatsState {
  businesses: PlatformStatSlot<BusinessStats>;
  curatedSpots: PlatformStatSlot<CuratedSpotStats>;
  events: PlatformStatSlot<EventStats>;
  news: PlatformStatSlot<NewsStats>;
}

const initialSlot = <T>(): PlatformStatSlot<T> => ({
  data: null,
  loading: true,
  error: false,
});

export function usePlatformStats(): PlatformStatsState {
  const [businesses, setBusinesses] = useState<PlatformStatSlot<BusinessStats>>(initialSlot);
  const [curatedSpots, setCuratedSpots] = useState<PlatformStatSlot<CuratedSpotStats>>(initialSlot);
  const [events, setEvents] = useState<PlatformStatSlot<EventStats>>(initialSlot);
  const [news, setNews] = useState<PlatformStatSlot<NewsStats>>(initialSlot);

  const businessService = useBusinessService();
  const curatedSpotService = useCuratedSpotService();
  const eventService = useEventService();
  const newsService = useNewsService();
  const isInitialMount = useRef(true);

  const fetchBusinesses = useCallback(async () => {
    try {
      const data = await businessService.getBusinessStats();
      setBusinesses({ data, loading: false, error: false });
    } catch (error) {
      console.error('Fehler beim Laden der Partner-Statistiken:', error);
      setBusinesses({ data: null, loading: false, error: true });
    }
  }, [businessService]);

  const fetchCuratedSpots = useCallback(async () => {
    try {
      const data = await curatedSpotService.getStats();
      setCuratedSpots({ data, loading: false, error: false });
    } catch (error) {
      console.error('Fehler beim Laden der Curated-Spots-Statistiken:', error);
      setCuratedSpots({ data: null, loading: false, error: true });
    }
  }, [curatedSpotService]);

  const fetchEvents = useCallback(async () => {
    try {
      const data = await eventService.getStats();
      setEvents({ data, loading: false, error: false });
    } catch (error) {
      console.error('Fehler beim Laden der Event-Statistiken:', error);
      setEvents({ data: null, loading: false, error: true });
    }
  }, [eventService]);

  const fetchNews = useCallback(async () => {
    try {
      const data = await newsService.getStats();
      setNews({ data, loading: false, error: false });
    } catch (error) {
      console.error('Fehler beim Laden der News-Statistiken:', error);
      setNews({ data: null, loading: false, error: true });
    }
  }, [newsService]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      void fetchBusinesses();
      void fetchCuratedSpots();
      void fetchEvents();
      void fetchNews();
    }
  }, [fetchBusinesses, fetchCuratedSpots, fetchEvents, fetchNews]);

  return { businesses, curatedSpots, events, news };
}
