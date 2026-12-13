import type { LucideIcon } from 'lucide-react';
import { Calendar, FileText, Sparkles, Store } from 'lucide-react';
import { CardContent } from '@/components/ui/card';
import { motion } from '@/components/motion';
import { AnimatedCard } from '@/components/AnimatedCard';
import { DashboardCardSkeleton } from '@/components/dashboard/DashboardCardSkeleton';
import { defaultTransition, fadeInUp, staggerContainer } from '@/lib/animations';
import { cardPresetHover } from '@/lib/designTokens';
import { cn } from '@/lib/utils';
import { PlatformStatsState, PlatformStatSlot } from '@/hooks/usePlatformStats';

interface MetricRow {
  label: string;
  value: string | number;
}

interface PlatformStatCardProps {
  icon: LucideIcon;
  title: string;
  headline: string | number;
  headlineLabel: string;
  rows: MetricRow[];
  loading: boolean;
  error: boolean;
  index: number;
}

export function formatStatAverage(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '–';
  }
  return value.toFixed(1).replace('.', ',');
}

function PlatformStatCard({
  icon: Icon,
  title,
  headline,
  headlineLabel,
  rows,
  loading,
  error,
  index,
}: PlatformStatCardProps) {
  if (loading) {
    return <DashboardCardSkeleton icon={Icon} titleText={title} />;
  }

  return (
    <AnimatedCard index={index} className={cn(cardPresetHover, 'p-4')}>
      <CardContent className="p-0">
        <div className="flex items-center gap-2 mb-3">
          <Icon className="h-5 w-5 text-foreground" />
          <span className="text-sm sm:text-base font-semibold text-foreground">{title}</span>
        </div>

        {error ? (
          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-bold text-muted-foreground">–</span>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Statistiken derzeit nicht verfügbar
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-2xl sm:text-3xl font-bold text-foreground">{headline}</span>
              <span className="text-xs sm:text-sm text-muted-foreground">{headlineLabel}</span>
            </div>

            <dl className="space-y-1 text-xs sm:text-sm">
              {rows.map(row => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="font-medium text-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </CardContent>
    </AnimatedCard>
  );
}

function isUnavailable<T>(slot: PlatformStatSlot<T>): boolean {
  return slot.error || slot.data === null;
}

export function DashboardPlatformStats({
  businesses,
  curatedSpots,
  events,
  news,
}: PlatformStatsState) {
  return (
    <motion.div
      className="space-y-3"
      variants={fadeInUp}
      initial="initial"
      animate="animate"
      transition={defaultTransition}
      aria-label="Plattform-Kennzahlen"
    >
      <h2 className="text-xl font-semibold text-foreground">Plattform-Kennzahlen</h2>
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        transition={defaultTransition}
      >
        <PlatformStatCard
          icon={Store}
          title="Partner"
          headline={businesses.data?.active ?? 0}
          headlineLabel={`aktiv von ${businesses.data?.total ?? 0}`}
          rows={[
            { label: 'Mit Account', value: businesses.data?.withAccount ?? 0 },
            { label: 'Ausstehend', value: businesses.data?.pending ?? 0 },
            { label: 'Inaktiv', value: businesses.data?.inactive ?? 0 },
          ]}
          loading={businesses.loading}
          error={isUnavailable(businesses)}
          index={0}
        />

        <PlatformStatCard
          icon={Sparkles}
          title="Curated Spots"
          headline={curatedSpots.data?.active ?? 0}
          headlineLabel={`aktiv von ${curatedSpots.data?.total ?? 0}`}
          rows={[
            { label: 'Kids Spots', value: curatedSpots.data?.kidsSpots ?? 0 },
            { label: 'Ausstehend', value: curatedSpots.data?.pending ?? 0 },
            { label: 'Nutzerbewertungen', value: curatedSpots.data?.totalUserRatings ?? 0 },
            {
              label: 'Ø Redaktionsbewertung',
              value: formatStatAverage(curatedSpots.data?.averageAdminRating),
            },
            {
              label: 'Ø Nutzerbewertung',
              value: formatStatAverage(curatedSpots.data?.averageUserRating),
            },
          ]}
          loading={curatedSpots.loading}
          error={isUnavailable(curatedSpots)}
          index={1}
        />

        <PlatformStatCard
          icon={Calendar}
          title="Events"
          headline={events.data?.active ?? 0}
          headlineLabel={`aktiv von ${events.data?.total ?? 0}`}
          rows={[
            { label: 'Ausstehend', value: events.data?.pending ?? 0 },
            { label: 'Gesamt-Favoriten', value: events.data?.totalFavorites ?? 0 },
            {
              label: 'Ø Favoriten',
              value: formatStatAverage(events.data?.averageFavorites),
            },
          ]}
          loading={events.loading}
          error={isUnavailable(events)}
          index={2}
        />

        <PlatformStatCard
          icon={FileText}
          title="News"
          headline={news.data?.total ?? 0}
          headlineLabel="Beiträge"
          rows={[
            { label: 'Gesamt-Views', value: news.data?.totalViews ?? 0 },
            {
              label: 'Ø Views',
              value: formatStatAverage(news.data?.averageViews),
            },
          ]}
          loading={news.loading}
          error={isUnavailable(news)}
          index={3}
        />
      </motion.div>
    </motion.div>
  );
}
