import { useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useQueryState, parseAsStringLiteral } from 'nuqs';

import { SEO } from '@/components/SEO';
import { Button, Heading, Kicker } from '@/components/atoms';
import { DayTabs } from '@/components/molecules';
import { ShapedSection, SiteFooter } from '@/components/organisms';
import { ProgramScheduleItemCard } from '@/components/scheduling';
import { workshopProgramSections } from '@/data';
import { useCurrency } from '@/contexts/CurrencyContext';
import { createWorkshopsScheduleQueryOptions } from '@/lib/queries/workshops';
import type { PublicProgramScheduleItem } from '@/lib/types/program-schedule';
import type { WorkshopOfferingSummary } from '@/lib/workshops/stripePriceLookup';
import type { GetStaticProps } from 'next';
import { getPublishedProgram } from '@/lib/edition/published';
import { edition } from '@/config/edition';

const TAB_VALUES = ['morning', 'lunch', 'afternoon'] as const;
type TabValue = (typeof TAB_VALUES)[number];

const DAY_DATE = '2026-09-10';

function filterDay(items: PublicProgramScheduleItem[]) {
  return items.filter((item) => item.date === DAY_DATE);
}

function partitionByTab(items: PublicProgramScheduleItem[]) {
  const dayItems = filterDay(items);
  return {
    morning: dayItems.filter(
      (item) => Number(item.start_time.slice(0, 2)) < 13 && item.type !== 'break'
    ),
    lunch: dayItems.filter(
      (item) => item.type === 'break' && Number(item.start_time.slice(0, 2)) === 13
    ),
    afternoon: dayItems.filter(
      (item) => Number(item.start_time.slice(0, 2)) >= 14 && item.type !== 'event'
    ),
  };
}

function hasPublishedWorkshop(items: PublicProgramScheduleItem[]) {
  return items.some((item) => item.type === 'session' && item.session?.type === 'workshop');
}

function getWorkshopOffering(
  item: PublicProgramScheduleItem,
  offerings: Record<string, WorkshopOfferingSummary>
) {
  if (item.type !== 'session' || item.session?.type !== 'workshop') {
    return null;
  }

  return offerings[item.session.id]
    ?? (item.session.cfp_submission_id
      ? offerings[item.session.cfp_submission_id]
      : undefined)
    ?? null;
}

function orderWorkshopsByOccupancy(
  items: PublicProgramScheduleItem[],
  offerings: Record<string, WorkshopOfferingSummary>
) {
  const workshops = items
    .map((item, originalIndex) => ({
      item,
      offering: getWorkshopOffering(item, offerings),
      originalIndex,
    }))
    .filter(({ item }) => item.type === 'session' && item.session?.type === 'workshop')
    .sort((a, b) => {
      const availabilityRank = (offering: WorkshopOfferingSummary | null) =>
        offering?.soldOut ? 2 : offering ? 0 : 1;
      const rankDifference = availabilityRank(a.offering) - availabilityRank(b.offering);
      if (rankDifference !== 0) return rankDifference;
      if (!a.offering || !b.offering) return a.originalIndex - b.originalIndex;

      const aOccupancy = a.offering.capacity > 0
        ? a.offering.enrolledCount / a.offering.capacity
        : a.offering.enrolledCount;
      const bOccupancy = b.offering.capacity > 0
        ? b.offering.enrolledCount / b.offering.capacity
        : b.offering.enrolledCount;

      return aOccupancy - bOccupancy || a.originalIndex - b.originalIndex;
    })
    .map(({ item }) => item);

  let workshopIndex = 0;
  return items.map((item) => {
    if (item.type !== 'session' || item.session?.type !== 'workshop') return item;
    return workshops[workshopIndex++] ?? item;
  });
}

interface WorkshopsPageProps {
  /** The program without prices. Prices load in the browser while sales are open. */
  items: PublicProgramScheduleItem[];
}

export default function WorkshopsPage({ items: publishedItems }: WorkshopsPageProps) {
  // URL-driven so back-navigation and shared links preserve the slot view.
  const [activeTab, setActiveTab] = useQueryState<TabValue>(
    'slot',
    parseAsStringLiteral(TAB_VALUES).withDefault('morning').withOptions({ shallow: true, clearOnDefault: true })
  );
  const tabsRef = useRef<HTMLDivElement>(null);
  const { currency } = useCurrency();

  const queryOptions = useMemo(
    () => createWorkshopsScheduleQueryOptions(currency),
    [currency]
  );
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    ...queryOptions,
    enabled: !edition.hasEnded,
  });

  const partitioned = useMemo(
    () => (data ? partitionByTab(data.items) : null),
    [data]
  );

  const visibleItems = useMemo(() => {
    if (edition.hasEnded) return filterDay(publishedItems);
    if (!partitioned || !data) return [];

    const items = activeTab === 'morning'
      ? partitioned.morning
      : activeTab === 'afternoon'
        ? partitioned.afternoon
        : partitioned.lunch;

    return orderWorkshopsByOccupancy(items, data.offeringsBySubmissionId);
  }, [activeTab, data, partitioned, publishedItems]);

  const showAfternoonMobileHint =
    activeTab === 'morning' && Boolean(partitioned && hasPublishedWorkshop(partitioned.afternoon));

  const handleAfternoonHintClick = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    tabsRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });

    window.setTimeout(() => setActiveTab('afternoon'), prefersReducedMotion ? 0 : 300);
  };

  return (
    <>
      <SEO
        title="Workshops"
        description="The hands-on workshops of Zurich Engineering Day at ZurichJS Conf 2026, held on September 10, 2026 in Zurich, Switzerland."
        canonical="/workshops"
        ogImage="/api/og/workshops"
        keywords="zurichjs workshops, engineering day workshops, zurichjs conf workshops"
      />

      <main className="min-h-screen bg-brand-white">
        <ShapedSection shape="straight" variant="dark" dropTop dropBottom>
          <Kicker variant="dark" className="block mt-10">
            September 10, 2026
          </Kicker>
          <Heading level="h1" variant="dark" className="mt-4 text-3xl font-bold leading-none">
            Zurich Engineering Day
          </Heading>
          <p className="mt-6 max-w-screen-md text-lg text-brand-gray-light">
            A full day of workshops for software engineers from all domains.
          </p>
          <p className="mt-4 text-brand-gray-light">
            Organized by the ZurichJS team.
          </p>
        </ShapedSection>

        <ShapedSection shape="straight" variant="light" dropTop dropBottom compact>
          <div className="mx-auto max-w-screen-lg">
            {!edition.hasEnded && (
              <div ref={tabsRef}>
                <DayTabs
                  tabs={workshopProgramSections.map((section) => ({
                    id: section.id,
                    label: section.label,
                    date: section.date,
                  }))}
                  activeTab={activeTab}
                  onTabChange={(tabId) => {
                    if ((TAB_VALUES as readonly string[]).includes(tabId)) {
                      setActiveTab(tabId as TabValue);
                    }
                  }}
                  color="blue"
                  className="pt-0"
                />
              </div>
            )}

            <div className="mt-8 flex flex-col gap-4">
              {isLoading && <ScheduleSkeleton />}
              {isError && (
                <ScheduleError onRetry={() => refetch()} isRetrying={isFetching} />
              )}
              {data && visibleItems.length === 0 && !isLoading && (
                <p className="rounded-xl border border-brand-gray-lightest bg-brand-white p-6 text-center text-sm text-brand-gray-medium">
                  No published workshops in this slot yet — check back soon.
                </p>
              )}
              {visibleItems.map((item) => (
                  <ProgramScheduleItemCard
                    key={item.id}
                    item={item}
                    placeholderVariant={activeTab === 'lunch' ? 'slot' : 'plain'}
                    expandableSessions
                    offeringsBySubmissionId={data?.offeringsBySubmissionId}
                  />
                ))}
              {showAfternoonMobileHint && (
                  <button
                    type="button"
                    onClick={handleAfternoonHintClick}
                    className="inline font-bold underline decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40 focus-visible:ring-offset-2"
                  >
                    See afternoon sessions
                  </button>
              )}
            </div>
          </div>
        </ShapedSection>

        {!edition.hasEnded && (
          <ShapedSection shape="straight" variant="dark" compact>
            <div className="mx-auto max-w-screen-lg">
              <Kicker variant="dark" className="mb-3">Supercharge learning</Kicker>
              <Heading level="h2" variant="dark" className="text-lg sm:text-2xl font-bold leading-tight">
                Pair your conference experience with a workshop day
              </Heading>
              <p className="mt-4 max-w-2xl text-base leading-7 md:leading-8 text-brand-gray-light">
                Workshops are designed as a focused add-on for attendees who want more hands-on time with the speakers and topics they care about most.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="primary" asChild href="/#tickets">
                  Add the conference too
                </Button>
              </div>
            </div>
          </ShapedSection>
        )}

        {!edition.hasEnded && (
          <ShapedSection shape="straight" variant="medium" compact>
            <div className="mx-auto max-w-screen-lg">
              <Heading level="h2" variant="dark" className="text-lg sm:text-2xl font-bold leading-tight">
                Enable learning for everyone
              </Heading>
              <p className="mt-4 text-base leading-7 md:leading-8 text-brand-gray-light">
                Sponsorship helps us make Zurich Engineering Day accessible to more people. Partner packages include workshop seats for your team and can help fund learning opportunities for attendees who would otherwise miss out.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="blue" asChild href="/sponsorship">
                  Sponsor the conference
                </Button>
              </div>
            </div>
          </ShapedSection>
        )}

        <ShapedSection shape="straight" variant="dark" compactTop>
          <SiteFooter showContactLinks />
        </ShapedSection>
      </main>
    </>
  );
}

export const getStaticProps: GetStaticProps<WorkshopsPageProps> = async () => ({
  props: { items: await getPublishedProgram() },
  revalidate: 86400,
});

function ScheduleSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading workshop schedule">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-brand-gray-lightest bg-brand-gray-lightest p-5 animate-pulse"
        >
          <div className="h-3 w-20 rounded bg-brand-gray-light/60" />
          <div className="mt-3 h-5 w-3/4 rounded bg-brand-gray-light/70" />
          <div className="mt-4 flex gap-3">
            <div className="h-3 w-28 rounded bg-brand-gray-light/50" />
            <div className="h-3 w-24 rounded bg-brand-gray-light/50" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ScheduleError({ onRetry, isRetrying }: { onRetry: () => void; isRetrying: boolean }) {
  return (
    <div className="rounded-xl border border-brand-red/20 bg-brand-red/5 p-6 text-center">
      <p className="text-sm font-medium text-brand-black">Could not load the workshop schedule.</p>
      <div className="mt-4">
        <Button variant="blue" size="sm" onClick={onRetry} disabled={isRetrying}>
          {isRetrying ? 'Retrying…' : 'Try again'}
        </Button>
      </div>
    </div>
  );
}
