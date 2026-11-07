import { useApi, endpoints } from '../lib/api';
import { FeatureFlag } from '../models/feature-flag';

interface FeatureFlagResponse {
  key?: string;
  isEnabled?: boolean;
  enabled?: boolean;
  updatedAt?: string;
}

function normalizeFlag(key: string, raw: FeatureFlagResponse | null | undefined): FeatureFlag {
  return {
    key: raw?.key ?? key,
    isEnabled: raw?.isEnabled ?? raw?.enabled ?? false,
    updatedAt: raw?.updatedAt,
  };
}

export function useFeatureFlagService() {
  const api = useApi();

  return {
    getFlag: async (key: string): Promise<FeatureFlag> => {
      const raw = await api.getData<FeatureFlagResponse>(endpoints.featureFlagByKey(key));
      return normalizeFlag(key, raw);
    },

    updateFlag: async (key: string, isEnabled: boolean): Promise<FeatureFlag> => {
      const raw = await api.patchData<FeatureFlagResponse>(endpoints.featureFlagByKey(key), {
        isEnabled,
      });
      return normalizeFlag(key, raw);
    },
  };
}
