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
    curatedSpots: '/curated-spots',
    curatedSpotsAdmin: '/curated-spots/admin',
    curatedSpotAdminById: (id: string) => `/curated-spots/admin/${id}`,
    curatedSpotImages: (id: string) => `/curated-spots/${id}/images`,
    curatedSpotVideo: (id: string) => `/curated-spots/${id}/video`,
    curatedSpotsUserRatingsSettings: '/curated-spots/settings/user-ratings',
  },
}));

import { useCuratedSpotService } from '../curatedSpotService';

describe('curatedSpotService', () => {
  let service: ReturnType<typeof useCuratedSpotService>;

  beforeEach(() => {
    vi.clearAllMocks();
    service = useCuratedSpotService();
  });

  const sampleAddress = {
    street: 'Königstraße',
    houseNumber: '1',
    postalCode: '90402',
    city: 'Nürnberg',
    latitude: 49.45,
    longitude: 11.08,
  };

  const sampleSpot = {
    id: 'spot-1',
    name: 'Café',
    nameLower: 'café',
    descriptionMarkdown: 'Hi',
    imageUrls: [] as string[],
    keywordIds: [] as string[],
    address: sampleAddress,
    videoUrl: null as string | null,
    instagramUrl: null as string | null,
    websiteUrl: null as string | null,
    kidsProfile: null,
    isKidsSpot: false,
    kidsNotificationSentAt: null as string | null,
    status: 'PENDING' as const,
    isDeleted: false,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    createdByUserId: 'u1',
  };

  it('listAdmin calls GET /curated-spots/admin', async () => {
    mockApi.getData.mockResolvedValue([sampleSpot]);
    const list = await service.listAdmin();
    expect(mockApi.getData).toHaveBeenCalledWith('/curated-spots/admin');
    expect(list).toEqual([sampleSpot]);
  });

  it('getAdmin calls GET /curated-spots/admin/:id', async () => {
    mockApi.getData.mockResolvedValue(sampleSpot);
    const spot = await service.getAdmin('spot-1');
    expect(mockApi.getData).toHaveBeenCalledWith('/curated-spots/admin/spot-1');
    expect(spot).toEqual(sampleSpot);
  });

  it('create posts to /curated-spots', async () => {
    mockApi.postData.mockResolvedValue(sampleSpot);
    const dto = {
      name: 'Café',
      descriptionMarkdown: 'Hi',
      address: sampleAddress,
      status: 'PENDING' as const,
    };
    const spot = await service.create(dto);
    expect(mockApi.postData).toHaveBeenCalledWith('/curated-spots', dto);
    expect(spot).toEqual(sampleSpot);
  });

  it('patch calls PATCH /curated-spots/:id', async () => {
    mockApi.patchData.mockResolvedValue(sampleSpot);
    const body = { status: 'ACTIVE' as const };
    const spot = await service.patch('spot-1', body);
    expect(mockApi.patchData).toHaveBeenCalledWith('/curated-spots/spot-1', body);
    expect(spot).toEqual(sampleSpot);
  });

  const kidsProfile = {
    locationType: 'OUTDOOR' as const,
    suitableForToddlers: true,
    suitableForSchoolKids: true,
    isFree: true,
    isBadWeatherTip: false,
    equipmentTags: ['STROLLER_FRIENDLY' as const, 'STEP_FREE_ACCESS' as const],
  };

  it('create sends websiteUrl and kidsProfile to /curated-spots', async () => {
    mockApi.postData.mockResolvedValue({ ...sampleSpot, kidsProfile, isKidsSpot: true });
    const dto = {
      name: 'Spielplatz',
      descriptionMarkdown: 'Hi',
      address: sampleAddress,
      websiteUrl: 'https://beispiel.de',
      kidsProfile,
    };
    await service.create(dto);
    expect(mockApi.postData).toHaveBeenCalledWith('/curated-spots', dto);
  });

  it('patch with kidsProfile null removes the profile via the existing endpoint', async () => {
    mockApi.patchData.mockResolvedValue(sampleSpot);
    const body = { kidsProfile: null, websiteUrl: null };
    await service.patch('spot-1', body);
    expect(mockApi.patchData).toHaveBeenCalledWith('/curated-spots/spot-1', body);
    expect(mockApi.getData).not.toHaveBeenCalled();
  });

  it('patch with kidsProfile replaces the profile completely', async () => {
    mockApi.patchData.mockResolvedValue({ ...sampleSpot, kidsProfile, isKidsSpot: true });
    const body = { kidsProfile, websiteUrl: 'https://beispiel.de' };
    await service.patch('spot-1', body);
    expect(mockApi.patchData).toHaveBeenCalledWith('/curated-spots/spot-1', body);
  });

  it('delete calls DELETE /curated-spots/:id', async () => {
    mockApi.deleteData.mockResolvedValue({ ...sampleSpot, isDeleted: true });
    const spot = await service.delete('spot-1');
    expect(mockApi.deleteData).toHaveBeenCalledWith('/curated-spots/spot-1');
    expect(spot.isDeleted).toBe(true);
  });

  it('uploadImages posts FormData with images field', async () => {
    mockApi.postData.mockResolvedValue({ ...sampleSpot, imageUrls: ['https://x'] });
    const f1 = new File(['a'], 'a.png', { type: 'image/png' });
    const f2 = new File(['b'], 'b.png', { type: 'image/png' });
    await service.uploadImages('spot-1', [f1, f2]);
    expect(mockApi.postData).toHaveBeenCalledWith(
      '/curated-spots/spot-1/images',
      expect.any(FormData),
      { isFormData: true }
    );
    const fd = mockApi.postData.mock.calls[0][1] as FormData;
    expect(fd.getAll('images')).toHaveLength(2);
  });

  it('uploadVideo posts FormData with file field', async () => {
    mockApi.postData.mockResolvedValue(sampleSpot);
    const vf = new File(['v'], 'v.mp4', { type: 'video/mp4' });
    await service.uploadVideo('spot-1', vf);
    expect(mockApi.postData).toHaveBeenCalledWith(
      '/curated-spots/spot-1/video',
      expect.any(FormData),
      {
        isFormData: true,
      }
    );
    const fd = mockApi.postData.mock.calls[0][1] as FormData;
    expect(fd.get('file')).toBe(vf);
  });

  it('getUserRatingsSettings calls GET /curated-spots/settings/user-ratings', async () => {
    const settings = {
      id: 'curated_spots_user_ratings_settings' as const,
      isEnabled: true,
      updatedAt: '2024-01-01T12:00:00.000Z',
    };
    mockApi.getData.mockResolvedValue(settings);
    const result = await service.getUserRatingsSettings();
    expect(mockApi.getData).toHaveBeenCalledWith('/curated-spots/settings/user-ratings');
    expect(result).toEqual(settings);
  });

  it('patchUserRatingsSettings calls PATCH /curated-spots/settings/user-ratings', async () => {
    const settings = {
      id: 'curated_spots_user_ratings_settings' as const,
      isEnabled: false,
      updatedAt: '2024-01-02T12:00:00.000Z',
    };
    mockApi.patchData.mockResolvedValue(settings);
    const body = { isEnabled: false };
    const result = await service.patchUserRatingsSettings(body);
    expect(mockApi.patchData).toHaveBeenCalledWith('/curated-spots/settings/user-ratings', body);
    expect(result).toEqual(settings);
  });
});
