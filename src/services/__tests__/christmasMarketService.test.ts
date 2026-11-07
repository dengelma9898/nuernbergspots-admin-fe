const mockApi = {
  getData: vi.fn(),
  postData: vi.fn(),
  patchData: vi.fn(),
  putData: vi.fn(),
  deleteData: vi.fn(),
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
};

vi.mock('../../lib/api', () => ({
  useApi: () => mockApi,
  endpoints: {
    christmasMarkets: '/christmas-markets',
    christmasMarketById: (id: string) => `/christmas-markets/${encodeURIComponent(id)}`,
    featureFlagByKey: (key: string) => `/feature-flags/${encodeURIComponent(key)}`,
  },
}));

import { useChristmasMarketService } from '../christmasMarketService';
import { useFeatureFlagService } from '../featureFlagService';
import type { ChristmasMarket } from '@/models/christmas-market';

const sampleMarket: ChristmasMarket = {
  id: 'm1',
  name: 'Christkindlesmarkt',
  city: 'Nürnberg',
  place: 'Hauptmarkt',
  description: 'Beschreibung',
  periodLabel: '28. Nov – 24. Dez',
  openingHoursLabel: 'täglich 10–21 Uhr',
  startDate: '2026-11-28',
  endDate: '2026-12-24',
  latitude: 49.4543,
  longitude: 11.0775,
  imageUrl: 'https://img/1.jpg',
  highlights: ['Christkind'],
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

describe('christmasMarketService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getAll calls GET /christmas-markets', async () => {
    mockApi.getData.mockResolvedValue([sampleMarket]);
    const service = useChristmasMarketService();
    await expect(service.getAll()).resolves.toEqual([sampleMarket]);
    expect(mockApi.getData).toHaveBeenCalledWith('/christmas-markets');
  });

  it('getById calls GET /christmas-markets/:id', async () => {
    mockApi.getData.mockResolvedValue(sampleMarket);
    const service = useChristmasMarketService();
    await service.getById('m1');
    expect(mockApi.getData).toHaveBeenCalledWith('/christmas-markets/m1');
  });

  it('create posts the DTO to /christmas-markets', async () => {
    mockApi.postData.mockResolvedValue(sampleMarket);
    const service = useChristmasMarketService();
    const dto = {
      name: 'Christkindlesmarkt',
      city: 'Nürnberg',
      place: 'Hauptmarkt',
      description: 'Beschreibung',
      periodLabel: '28. Nov – 24. Dez',
      openingHoursLabel: 'täglich 10–21 Uhr',
      latitude: 49.4543,
      longitude: 11.0775,
      highlights: ['Christkind'],
    };
    await service.create(dto);
    expect(mockApi.postData).toHaveBeenCalledWith('/christmas-markets', dto);
  });

  it('update patches /christmas-markets/:id', async () => {
    mockApi.patchData.mockResolvedValue(sampleMarket);
    const service = useChristmasMarketService();
    await service.update('m1', { name: 'Neuer Name' });
    expect(mockApi.patchData).toHaveBeenCalledWith('/christmas-markets/m1', {
      name: 'Neuer Name',
    });
  });

  it('remove deletes /christmas-markets/:id', async () => {
    mockApi.delete.mockResolvedValue(undefined);
    const service = useChristmasMarketService();
    await service.remove('m1');
    expect(mockApi.delete).toHaveBeenCalledWith('/christmas-markets/m1');
  });
});

describe('featureFlagService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('getFlag calls GET /feature-flags/christmas-markets and normalizes isEnabled', async () => {
    mockApi.getData.mockResolvedValue({ key: 'christmas-markets', isEnabled: true });
    const service = useFeatureFlagService();
    await expect(service.getFlag('christmas-markets')).resolves.toEqual({
      key: 'christmas-markets',
      isEnabled: true,
      updatedAt: undefined,
    });
    expect(mockApi.getData).toHaveBeenCalledWith('/feature-flags/christmas-markets');
  });

  it('getFlag accepts the enabled alias', async () => {
    mockApi.getData.mockResolvedValue({ enabled: false });
    const service = useFeatureFlagService();
    await expect(service.getFlag('christmas-markets')).resolves.toMatchObject({
      isEnabled: false,
    });
  });

  it('updateFlag patches /feature-flags/christmas-markets with isEnabled', async () => {
    mockApi.patchData.mockResolvedValue({ key: 'christmas-markets', isEnabled: false });
    const service = useFeatureFlagService();
    await service.updateFlag('christmas-markets', false);
    expect(mockApi.patchData).toHaveBeenCalledWith('/feature-flags/christmas-markets', {
      isEnabled: false,
    });
  });
});
