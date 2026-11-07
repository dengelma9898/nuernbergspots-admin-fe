import { useApi, endpoints } from '../lib/api';
import {
  ChristmasMarket,
  CreateChristmasMarketDto,
  PatchChristmasMarketDto,
} from '../models/christmas-market';

export function useChristmasMarketService() {
  const api = useApi();

  return {
    getAll: async (): Promise<ChristmasMarket[]> => {
      return api.getData<ChristmasMarket[]>(endpoints.christmasMarkets);
    },

    getById: async (id: string): Promise<ChristmasMarket> => {
      return api.getData<ChristmasMarket>(endpoints.christmasMarketById(id));
    },

    create: async (dto: CreateChristmasMarketDto): Promise<ChristmasMarket> => {
      return api.postData<ChristmasMarket>(endpoints.christmasMarkets, dto);
    },

    update: async (id: string, dto: PatchChristmasMarketDto): Promise<ChristmasMarket> => {
      return api.patchData<ChristmasMarket>(endpoints.christmasMarketById(id), dto);
    },

    remove: async (id: string): Promise<void> => {
      await api.delete(endpoints.christmasMarketById(id));
    },
  };
}
