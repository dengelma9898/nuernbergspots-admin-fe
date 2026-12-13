export interface BusinessStats {
  total: number;
  active: number;
  pending: number;
  inactive: number;
  withAccount: number;
}

export interface CuratedSpotStats {
  total: number;
  active: number;
  pending: number;
  kidsSpots: number;
  totalUserRatings: number;
  averageAdminRating: number | null;
  averageUserRating: number | null;
}

export interface EventStats {
  total: number;
  active: number;
  pending: number;
  totalFavorites: number;
  averageFavorites: number | null;
}

export interface NewsStats {
  total: number;
  totalViews: number;
  averageViews: number | null;
}
