import { describe, expect, it } from 'vitest';

import {
  KIDS_EQUIPMENT_TAGS,
  KIDS_EQUIPMENT_TAG_LABELS,
  formatKidsInvisibleReasons,
  getKidsInvisibleReasons,
  isKidsEquipmentTag,
  isKidsLocationType,
  isKidsSpot,
} from '@/lib/kidsSpots';

describe('kidsSpots', () => {
  it('hat für jeden Ausstattungs-Tag ein Label', () => {
    expect(KIDS_EQUIPMENT_TAGS).toHaveLength(6);
    for (const tag of KIDS_EQUIPMENT_TAGS) {
      expect(KIDS_EQUIPMENT_TAG_LABELS[tag]).toBeTruthy();
    }
  });

  it('erkennt nur bekannte Tags und Standorttypen', () => {
    expect(isKidsEquipmentTag('PLAY_AREA')).toBe(true);
    expect(isKidsEquipmentTag('FREE_TEXT')).toBe(false);
    expect(isKidsEquipmentTag(42)).toBe(false);
    expect(isKidsLocationType('BOTH')).toBe(true);
    expect(isKidsLocationType('ROOFTOP')).toBe(false);
  });

  it('leitet isKidsSpot aus dem Flag bzw. dem Profil ab', () => {
    expect(isKidsSpot({ isKidsSpot: true, kidsProfile: null })).toBe(true);
    expect(isKidsSpot({ isKidsSpot: false, kidsProfile: null })).toBe(false);
    const legacy = { kidsProfile: { locationType: 'INDOOR' } } as never;
    expect(isKidsSpot(legacy)).toBe(true);
    expect(isKidsSpot({} as never)).toBe(false);
  });

  it('liefert Sichtbarkeitsgründe', () => {
    expect(getKidsInvisibleReasons('ACTIVE', 1)).toEqual([]);
    expect(getKidsInvisibleReasons('PENDING', 1)).toEqual(['NOT_ACTIVE']);
    expect(getKidsInvisibleReasons('ACTIVE', 0)).toEqual(['NO_PHOTO']);
    expect(formatKidsInvisibleReasons(getKidsInvisibleReasons('PENDING', 0))).toBe(
      'Status nicht aktiv, Foto fehlt'
    );
  });
});
