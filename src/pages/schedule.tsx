import { type ReactNode } from 'react';
import type { GetServerSideProps } from 'next';
import { useQuery } from '@tanstack/react-query';
import { useQueryState, parseAsStringLiteral } from 'nuqs';
import { SEO } from '@/components/SEO';
import { Button, Heading, Kicker } from '@/components/atoms';
import { DayTabs } from '@/components/molecules';
import { ShapedSection, SiteFooter } from '@/components/organisms';
import { useCurrency } from '@/contexts/CurrencyContext';
import { createWorkshopsScheduleQueryOptions } from '@/lib/queries/workshops';
import { PlaceholderCard, ProgramScheduleItemCard, SessionFeedbackForm, type FeedbackSubject } from '@/components/scheduling';
import { communityDayMeetup, publicProgramTabs, warmupChillRun, warmupChillRunScheduleItem } from '@/data';
import { useSessionFeedback } from '@/hooks/useSessionFeedback';
import { useZurichClock } from '@/hooks/useZurichClock';
import { analytics } from '@/lib/analytics/client';
import type { EventProperties } from '@/lib/analytics/events';
import {
  getScheduleItemStatus,
  getZurichClock,
  isEventDay,
  isFeedbackOpen,
  resolveDefaultScheduleDay,
  secondsUntilZurichMidnight,
} from '@/lib/feedback/schedule-status';
import { PREVIEW_CLOCK_PARAM, resolvePreviewInstant } from '@/lib/feedback/preview-clock';
import type { ScheduleDayParam, ZurichClock } from '@/lib/types/session-feedback';
import { getPublishedProgram } from '@/lib/edition/published';
import type { PublicProgramScheduleItem } from '@/lib/types/program-schedule';
import { edition } from '@/config/edition';

interface SchedulePageProps {
  items: PublicProgramScheduleItem[];
  /**
   * Tab to open when the URL has no `?day=`. Decided server-side from the
   * venue clock so the conference day is the landing tab on the day itself.
   */
  initialDay: ScheduleDayParam;
  /**
   * Frozen clock (ISO instant) when the page is opened with `?at=…` outside
   * production — lets the team rehearse conference day. Null on the live site.
   */
  previewAt: string | null;
}

const DAY_PARAMS = ['community', 'workshop', 'conf'] as const satisfies readonly ScheduleDayParam[];

const FEEDBACK_SUBJECTS: Record<'talk' | 'workshop' | 'panel', FeedbackSubject> = {
  talk: 'talk',
  workshop: 'workshop',
  panel: 'panel',
};

const scheduleDayParamToTab: Record<(typeof DAY_PARAMS)[number], (typeof publicProgramTabs)[number]['id']> = {
  community: 'community',
  workshop: 'warmup',
  conf: 'conference',
};

const scheduleTabToDayParam: Record<(typeof publicProgramTabs)[number]['id'], (typeof DAY_PARAMS)[number]> = {
  community: 'community',
  warmup: 'workshop',
  conference: 'conf',
};

export default function SchedulePage({ items, initialDay, previewAt }: SchedulePageProps): React.JSX.Element {
  // URL-driven via nuqs so tab flips don't emit router events (and phantom
  // $pageview captures), matching the workshops page pattern.
  const [dayParam, setDayParam] = useQueryState(
    'day',
    parseAsStringLiteral(DAY_PARAMS).withDefault(initialDay).withOptions({ shallow: true, clearOnDefault: true })
  );
  // Venue clock drives feedback mode: null until mounted (hydration-safe), so
  // the server-rendered schedule is time-neutral and the live badge + forms
  // appear on the client. Ticks every 30s so "Live now" moves with the day.
  const clock = useZurichClock(previewAt);
  const { submitted, submit, pendingItemIds, errors } = useSessionFeedback({ previewAt });
  const activeTab = scheduleDayParamToTab[dayParam];
  const activeScheduleTab = publicProgramTabs.find((tab) => tab.id === activeTab) ?? publicProgramTabs[0];
  // Workshop offerings so workshop rows show their price + add-to-cart chip
  // here too, not only on /workshops. Shares the TanStack cache with that page.
  const { currency } = useCurrency();
  const { data: workshopsData } = useQuery({
    ...createWorkshopsScheduleQueryOptions(currency),
    enabled: !edition.hasEnded,
  });
  const dayItems = activeScheduleTab.sessionDate
    ? items.filter((item) => item.date === activeScheduleTab.sessionDate)
    : items.filter((item) => item.date === '2026-09-09');
  const visibleItems = activeTab === 'warmup'
    ? [...dayItems, warmupChillRunScheduleItem].sort((a, b) => a.start_time.localeCompare(b.start_time))
    : dayItems;

  const getEventActions = (item: PublicProgramScheduleItem): ReactNode => {
    if (!edition.hasEnded && item.type === 'event' && item.date === '2026-09-09' && item.title.toLowerCase().includes('meetup')) {
      return (
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" asChild href={communityDayMeetup.agendaUrl}>
            View the agenda
          </Button>
          <Button variant="blue" asChild href={communityDayMeetup.rsvpUrl}>
            RSVP on Meetup
          </Button>
        </div>
      );
    }

    return undefined;
  };

  /** Live status + feedback form for session cards once the venue clock is known. */
  const getFeedbackProps = (item: PublicProgramScheduleItem) => {
    if (!clock || item.type !== 'session' || !item.session || !item.session_kind) return {};
    const liveStatus = getScheduleItemStatus(item, clock);
    if (!isFeedbackOpen(item, clock) || liveStatus === 'upcoming') return { liveStatus };
    const session = item.session;
    const sessionKind = item.session_kind;
    return {
      liveStatus,
      feedback: (
        <SessionFeedbackForm
          subject={FEEDBACK_SUBJECTS[sessionKind]}
          submitted={submitted[item.id] ?? null}
          isSubmitting={pendingItemIds.has(item.id)}
          errorMessage={errors[item.id] ?? null}
          onSubmit={({ rating, comment }) =>
            submit({
              scheduleItemId: item.id,
              sessionId: session.id,
              sessionKind,
              sessionStatus: liveStatus,
              rating,
              comment,
            })
          }
        />
      ),
    };
  };

  return (
    <>
      <SEO
        title="Schedule"
        description="The schedule of ZurichJS Conf 2026: community day on September 9, workshops on September 10, and the conference on September 11, 2026 in Zurich."
        canonical="/schedule"
        ogImage="/api/og/schedule"
        keywords="zurichjs schedule, conference schedule, workshop schedule, talk schedule"
      />

      <main className="min-h-screen bg-brand-white">
        <ShapedSection shape="straight" variant="dark" dropTop dropBottom>
          <Kicker variant="dark" className="block mt-10">
            September 9-11, 2026
          </Kicker>
          <Heading level="h1" variant="dark" className="mt-4 text-3xl font-bold leading-none">
            ZurichJS Conf 2026 Schedule
          </Heading>
          <p className="mt-6 max-w-screen-md text-lg text-brand-gray-light">
            A bird&#39;s-eye view of all the learning opportunities and activities that made up the conf experience in Zurich.
          </p>
        </ShapedSection>

        <ShapedSection shape="straight" variant="light" dropTop dropBottom compact>
          <div className="mx-auto max-w-screen-lg">
            <DayTabs
              tabs={publicProgramTabs.map((tab) => ({
                id: tab.id,
                label: tab.label,
                date: tab.date,
              }))}
              activeTab={activeTab}
              onTabChange={(tabId) => {
                const nextTab = tabId as (typeof publicProgramTabs)[number]['id'];
                if (nextTab === activeTab) return;

                analytics.track('schedule_tab_changed', {
                  selected_tab: nextTab,
                  previous_tab: activeTab,
                  tab_location: '/schedule',
                } as EventProperties<'schedule_tab_changed'>);
                void setDayParam(scheduleTabToDayParam[nextTab]);
              }}
              className="pt-0"
            />

            <div className="mt-8 flex flex-col gap-4">
              {visibleItems.length > 0 ? (
                visibleItems.map((item, index) => (
                  <ProgramScheduleItemCard
                    key={item.id}
                    item={item}
                    defaultOpen={index === 0}
                    placeholderVariant="plain"
                    expandableSessions
                    eventActions={getEventActions(item)}
                    eventLink={!edition.hasEnded && item.id === warmupChillRunScheduleItem.id
                      ? { label: 'Info and RSVP', href: warmupChillRun.rsvpUrl }
                      : undefined}
                    offeringsBySubmissionId={workshopsData?.offeringsBySubmissionId}
                    {...getFeedbackProps(item)}
                  />
                ))
              ) : activeTab === 'community' ? null : (
                <PlaceholderCard
                  id={`schedule-${activeScheduleTab.id}-tba`}
                  title="To be announced"
                  startTime={null}
                  durationMinutes={0}
                  variant="plain"
                />
              )}
            </div>
          </div>
        </ShapedSection>

        <ShapedSection shape="straight" variant="dark" compact>
          <div className="mx-auto max-w-screen-lg">
            <Kicker variant="dark" className="mb-4">
              Meet The Lineup
            </Kicker>
            <Heading level="h2" variant="dark" className="text-lg sm:text-2xl font-bold leading-tight">
              Explore the speakers behind the sessions
            </Heading>
            <p className="mt-6 max-w-2xl text-base leading-8 text-brand-gray-light">
              Head over to the speakers page to get more context on the people who brought the ideas, stories, and hands-on experience to the conference.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="primary" asChild href="/speakers">
                See all speakers
              </Button>
            </div>
          </div>
        </ShapedSection>

        {!edition.hasEnded && (
          <ShapedSection shape="straight" variant="medium" compact>
            <div className="mx-auto max-w-screen-lg">
              <Kicker variant="dark" className="mb-4">
                Join Us
              </Kicker>
              <Heading level="h2" variant="dark" className="text-lg sm:text-2xl font-bold leading-tight">
                Get your ticket and plan your conference week
              </Heading>
              <p className="mt-6 max-w-2xl text-base leading-8 text-brand-gray-light">
                Use the public schedule to decide how you want to spend your time, then secure your spot for the talks, the workshops, and the people you want to meet in person.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="primary" asChild href="/#tickets">
                  Get your ticket
                </Button>
              </div>
            </div>
          </ShapedSection>
        )}

        {!edition.hasEnded && (
          <ShapedSection shape="straight" variant="dark" compact>
            <div className="mx-auto max-w-screen-lg">
              <Kicker variant="dark" className="mb-4">
                Bring Your Team
              </Kicker>
              <Heading level="h2" variant="dark" className="text-lg sm:text-2xl font-bold leading-tight">
                Want to bring your team or support the conference?
              </Heading>
              <p className="mt-6 max-w-2xl text-base leading-8 text-brand-gray-light">
                Sponsorship helps us make the conference possible and gives companies a strong way to support learning, visibility, and shared team experiences across workshops and talks.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="blue" asChild href="/sponsorship">
                  Bring your team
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

/** Cache-Control for the public schedule, never outliving the venue day it was rendered on. */
function scheduleCacheControl(clock: ZurichClock): string {
  const untilMidnight = secondsUntilZurichMidnight(clock);
  const [maxAge, swr] = isEventDay(clock) ? [300, 600] : [86400, 604800];
  const cappedMaxAge = Math.min(maxAge, untilMidnight);
  const cappedSwr = Math.min(swr, Math.max(0, untilMidnight - cappedMaxAge));
  return `public, s-maxage=${cappedMaxAge}, stale-while-revalidate=${cappedSwr}`;
}

export const getServerSideProps: GetServerSideProps<SchedulePageProps> = async (ctx) => {
  const previewInstant = resolvePreviewInstant(ctx.query[PREVIEW_CLOCK_PARAM]);
  const clock = getZurichClock(previewInstant ?? new Date());
  // The default tab flips with the venue calendar, so no CDN copy — fresh or
  // stale-while-revalidate — may outlive the day it was rendered on. Around the
  // event the schedule itself changes too, so lifetimes shrink further. A
  // rehearsal render is never cached at all.
  ctx.res.setHeader('Cache-Control', previewInstant ? 'private, no-store, max-age=0' : scheduleCacheControl(clock));

  const items = await getPublishedProgram();

  return {
    props: {
      items,
      initialDay: resolveDefaultScheduleDay(clock),
      previewAt: previewInstant ? previewInstant.toISOString() : null,
    },
  };
};
