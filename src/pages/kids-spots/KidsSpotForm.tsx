import { useCuratedSpotForm } from '@/hooks/useCuratedSpotForm';
import { CuratedSpotFormFields } from '@/components/curated-spots/CuratedSpotFormFields';

/** Eigene Route für Kids-Spots (Curated Spot mit Kids-Profil); siehe Backend ADR 0001. */
export function KidsSpotForm() {
  const form = useCuratedSpotForm('kids');
  return <CuratedSpotFormFields {...form} />;
}
