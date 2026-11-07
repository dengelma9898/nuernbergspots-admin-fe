export interface FeatureFlag {
  key: string;
  isEnabled: boolean;
  updatedAt?: string;
}

/** Zentrale Feature-Flag-Keys des Backends (GET/PATCH /feature-flags/:key). */
export const FEATURE_FLAG_KEYS = {
  christmasMarkets: 'christmas-markets',
} as const;
