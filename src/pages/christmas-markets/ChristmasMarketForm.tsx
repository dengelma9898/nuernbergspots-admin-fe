import { ChristmasMarketFormFields } from '@/components/christmas-markets/ChristmasMarketFormFields';
import { useChristmasMarketForm } from '@/hooks/useChristmasMarketForm';

export function ChristmasMarketForm() {
  const form = useChristmasMarketForm();
  return <ChristmasMarketFormFields {...form} />;
}
