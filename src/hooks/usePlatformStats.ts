import { Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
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

async function loadStatSlot<T>(
  fetcher: () => Promise<T>,
  setSlot: Dispatch<SetStateAction<PlatformStatSlot<T>>>,
  errorLabel: string
): Promise<void> {
  try {
    const data = await fetcher();
    setSlot({ data, loading: false, error: false });
  } catch (error) {
    console.error(`Fehler beim Laden der ${errorLabel}:`, error);
    setSlot({ data: null, loading: false, error: true });
  }
}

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

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      void loadStatSlot(
        () => businessService.getBusinessStats(),
        setBusinesses,
        'Partner-Statistiken'
      );
      void loadStatSlot(
        () => curatedSpotService.getCuratedSpotStats(),
        setCuratedSpots,
        'Curated-Spots-Statistiken'
      );
      void loadStatSlot(() => eventService.getEventStats(), setEvents, 'Event-Statistiken');
      void loadStatSlot(() => newsService.getNewsStats(), setNews, 'News-Statistiken');
    }
  }, [businessService, curatedSpotService, eventService, newsService]);

  return { businesses, curatedSpots, events, news };
}
