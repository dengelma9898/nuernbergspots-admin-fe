import type { CuratedSpot, KidsEquipmentTag, KidsLocationType } from '@/models/curated-spot';

/**
 * Kids-Spots sind Curated Spots mit `kidsProfile` (Backend ADR 0001). Das Admin-FE pflegt sie
 * bewusst über die eigene Route `/kids-spots`; es gibt keine neue Backend-Entität.
 */

export const KIDS_EQUIPMENT_TAGS: readonly KidsEquipmentTag[] = [
  'DIAPER_CHANGING_FACILITY',
  'STROLLER_FRIENDLY',
  'NURSING_FRIENDLY',
  'PLAY_AREA',
  'CHILD_SEATS',
  'STEP_FREE_ACCESS',
];

export const KIDS_EQUIPMENT_TAG_LABELS: Record<KidsEquipmentTag, string> = {
  DIAPER_CHANGING_FACILITY: 'Wickelmöglichkeit vorhanden',
  STROLLER_FRIENDLY: 'Kinderwagenfreundlich',
  NURSING_FRIENDLY: 'Stillmöglichkeit vorhanden',
  PLAY_AREA: 'Spielecke / Spielmöglichkeit',
  CHILD_SEATS: 'Kinderstühle vorhanden',
  STEP_FREE_ACCESS: 'Stufenloser Zugang',
};

export const KIDS_LOCATION_TYPES: readonly KidsLocationType[] = ['INDOOR', 'OUTDOOR', 'BOTH'];

export const KIDS_LOCATION_TYPE_LABELS: Record<KidsLocationType, string> = {
  INDOOR: 'Indoor (drinnen)',
  OUTDOOR: 'Outdoor (draußen)',
  BOTH: 'Beides (drinnen und draußen)',
};

export const KIDS_AGE_GROUP_ERROR =
  'Bitte mindestens eine Altersgruppe auswählen (Kleinkind oder Schulkind).';

export function isKidsEquipmentTag(value: unknown): value is KidsEquipmentTag {
  return typeof value === 'string' && (KIDS_EQUIPMENT_TAGS as readonly string[]).includes(value);
}

export function isKidsLocationType(value: unknown): value is KidsLocationType {
  return typeof value === 'string' && (KIDS_LOCATION_TYPES as readonly string[]).includes(value);
}

/** Backend-Flag bevorzugen, sonst aus dem Profil ableiten. */
export function isKidsSpot(spot: Pick<CuratedSpot, 'isKidsSpot' | 'kidsProfile'>): boolean {
  if (typeof spot.isKidsSpot === 'boolean') return spot.isKidsSpot;
  return spot.kidsProfile != null;
}

export type KidsInvisibleReason = 'NOT_ACTIVE' | 'NO_PHOTO';

/**
 * Gründe, warum ein Kids-Spot (noch) nicht in der Kids-Ansicht der App erscheint
 * (Status ACTIVE und mindestens ein Foto erforderlich). Leeres Array = kids-sichtbar.
 */
export function getKidsInvisibleReasons(
  status: CuratedSpot['status'],
  imageCount: number
): KidsInvisibleReason[] {
  const reasons: KidsInvisibleReason[] = [];
  if (status !== 'ACTIVE') reasons.push('NOT_ACTIVE');
  if (imageCount <= 0) reasons.push('NO_PHOTO');
  return reasons;
}

const REASON_LABELS: Record<KidsInvisibleReason, string> = {
  NOT_ACTIVE: 'Status nicht aktiv',
  NO_PHOTO: 'Foto fehlt',
};

export function formatKidsInvisibleReasons(reasons: KidsInvisibleReason[]): string {
  return reasons.map(r => REASON_LABELS[r]).join(', ');
}
