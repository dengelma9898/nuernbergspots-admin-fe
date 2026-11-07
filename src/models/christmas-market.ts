export interface ChristmasMarket {
  id: string;
  name: string;
  city: string;
  place: string;
  description: string;
  periodLabel: string;
  openingHoursLabel: string;
  /** ISO-Datum (YYYY-MM-DD) oder ISO-Zeitstempel; optional. */
  startDate?: string | null;
  endDate?: string | null;
  latitude: number;
  longitude: number;
  imageUrl?: string | null;
  highlights: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateChristmasMarketDto {
  name: string;
  city: string;
  place: string;
  description: string;
  periodLabel: string;
  openingHoursLabel: string;
  startDate?: string;
  endDate?: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
  highlights: string[];
}

export type PatchChristmasMarketDto = Partial<CreateChristmasMarketDto>;
