import type { BusinessAddress } from './business-address';

export type CuratedSpotStatus = 'PENDING' | 'ACTIVE';

/** Gleiche Struktur wie Partner-Adresse (`BusinessAddressDto`). */
export type CuratedSpotAddress = BusinessAddress;

export type KidsLocationType = 'INDOOR' | 'OUTDOOR' | 'BOTH';

export type KidsEquipmentTag =
  | 'DIAPER_CHANGING_FACILITY'
  | 'STROLLER_FRIENDLY'
  | 'NURSING_FRIENDLY'
  | 'PLAY_AREA'
  | 'CHILD_SEATS'
  | 'STEP_FREE_ACCESS';

export interface KidsProfile {
  locationType: KidsLocationType;
  /** Kleinkind: 0–5 Jahre */
  suitableForToddlers: boolean;
  /** Schulkind: ab 6 Jahren */
  suitableForSchoolKids: boolean;
  /** Eintritt für alle Parteien frei; Konsum vor Ort wird nicht betrachtet. */
  isFree: boolean;
  /** Redaktionelles Siegel; unabhängig von INDOOR/OUTDOOR/BOTH */
  isBadWeatherTip: boolean;
  equipmentTags: KidsEquipmentTag[];
}

export interface CuratedSpot {
  id: string;
  name: string;
  nameLower: string;
  descriptionMarkdown: string;
  imageUrls: string[];
  keywordIds: string[];
  /** Pflicht laut API; bei älteren Clients optional bis Migration. */
  address?: CuratedSpotAddress;
  videoUrl: string | null;
  instagramUrl: string | null;
  websiteUrl: string | null;
  kidsProfile: KidsProfile | null;
  /** Vom Backend abgeleitet: kidsProfile !== null. Nicht speichern und nie zurücksenden. */
  isKidsSpot: boolean;
  /** Zeitpunkt der einmalig gesendeten NEW_KIDS_SPOT-Push; null, solange keine gesendet wurde. */
  kidsNotificationSentAt: string | null;
  status: CuratedSpotStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdByUserId: string | null;
  /** Redaktionsbewertung 1–5; null bis zur ersten Vergabe (siehe Backend-Doku). */
  adminRating?: number | null;
  adminRatedAt?: string | null;
  userRatingAverage?: number | null;
  userRatingCount?: number;
}

export interface CreateCuratedSpotDto {
  name: string;
  descriptionMarkdown: string;
  address: CuratedSpotAddress;
  keywordIds?: string[];
  newKeywordNames?: string[];
  videoUrl?: string | null;
  instagramUrl?: string | null;
  websiteUrl?: string;
  kidsProfile?: KidsProfile;
  status?: CuratedSpotStatus;
  /** Optional bei Anlage; nur Ganzzahl 1–5. */
  adminRating?: number;
}

export type PatchCuratedSpotDto = Partial<{
  name: string;
  descriptionMarkdown: string;
  address: CuratedSpotAddress;
  keywordIds: string[];
  newKeywordNames: string[];
  videoUrl: string | null;
  instagramUrl: string | null;
  /** `null` entfernt die Website; fehlendes Feld lässt sie unverändert. */
  websiteUrl: string | null;
  /** `null` entfernt das Kids-Profil; Objekt ersetzt es vollständig; fehlend = unverändert. */
  kidsProfile: KidsProfile | null;
  status: CuratedSpotStatus;
  adminRating: number;
}>;

/** Toggle: Endnutzer dürfen Spot-Bewertungen abgeben (GET/PATCH gleicher Pfad). */
export interface CuratedSpotsUserRatingsSettings {
  id: 'curated_spots_user_ratings_settings';
  isEnabled: boolean;
  updatedAt: string;
  updatedBy?: string;
}
