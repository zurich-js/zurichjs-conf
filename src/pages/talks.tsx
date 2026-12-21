import type { GetStaticProps } from 'next';
import { SEO } from '@/components/SEO';
import { Button, Heading, Kicker } from '@/components/atoms';
import { ProgramScheduleItemCard } from '@/components/scheduling';
import { ShapedSection, SiteFooter } from '@/components/organisms';
import { getPublishedProgram } from '@/lib/edition/published';
import type { PublicProgramScheduleItem } from '@/lib/types/program-schedule';

interface TalksPageProps {
  items: PublicProgramScheduleItem[];
}

export default function TalksPage({ items }: TalksPageProps) {
  const visibleItems = items.filter((item) =>
    item.date === '2026-09-11' &&
    (
      (item.type === 'session' && item.session_kind === 'talk' && Boolean(item.session)) ||
      item.type === 'placeholder' ||
      (item.type === 'session' && !item.session)
    )
  );
  const firstPublishedIndex = visibleItems.findIndex((item) => item.type === 'session' && Boolean(item.session));

  return (
    <>
      <SEO
        title="Talks"
        description="Every talk of ZurichJS Conf 2026, held on September 11, 2026 in Zurich: JavaScript, CSS, frameworks, performance, security, and AI engineering."
        canonical="/talks"
        ogImage="/api/og/talks"
        keywords="zurichjs talks, conference talks, zurichjs conf talks"
      />

      <main className="min-h-screen bg-brand-white">
        <ShapedSection shape="straight" variant="dark" dropTop dropBottom className="relative">
          <Heading level="h1" variant="dark" className="max-md:mt-10 text-2xl md:text-3xl font-bold leading-none">
            ZurichJS Conference Talks
          </Heading>
          <p className="mt-4 text-base md:text-md">
            September 11, 2026
          </p>
          <p className="mt-16 max-w-screen-md text-lg md:text-xl font-bold">
            Browse the JavaScript, web, and engineering sessions of the conference day.
          </p>
          <p className="text-brand-gray-light absolute bottom-4 sm:bottom-10 md:bottom-20">Curated by the ZurichJS team.</p>
        </ShapedSection>

        <ShapedSection shape="straight" variant="light" dropTop dropBottom>
          <div className="mx-auto flex max-w-screen-lg flex-col gap-4">
            {visibleItems.length > 0 ? (
              visibleItems.map((item, index) => (
                <ProgramScheduleItemCard
                  key={item.id}
                  item={item}
                  defaultOpen={index === firstPublishedIndex}
                  placeholderVariant="plain"
                  expandableSessions
                />
              ))
            ) : (
              <div className="rounded-2xl bg-brand-gray-lightest p-6 md:p-8">
                <Heading level="h2" variant="light" className="text-lg md:text-xl">
                  The talk schedule is coming soon
                </Heading>
                <p className="mt-3 max-w-2xl text-base text-brand-gray-medium">
                  We&apos;re preparing the conference program. In the meantime, meet the experts joining us in Zurich.
                </p>
                <Button variant="black" asChild href="/speakers" className="mt-6">
                  Meet the speakers
                </Button>
              </div>
            )}
          </div>
        </ShapedSection>

        <ShapedSection shape="straight" variant="medium">
          <div className="mx-auto max-w-screen-lg">
            <Kicker variant="dark" className="mb-4">
              Supercharge Learning
            </Kicker>
            <Heading level="h2" variant="dark" className="text-lg sm:text-2xl font-bold leading-tight">
              Workshops to go deeper with industry experts
            </Heading>
            <p className="mt-6 max-w-2xl text-base leading-8 text-brand-gray-light">
              Talks gave the broad conference experience. Workshops gave the focused, hands-on follow-up on the day before.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="blue" asChild href="/workshops">
                Explore workshops
              </Button>
            </div>
          </div>
        </ShapedSection>

        <ShapedSection shape="straight" variant="dark" compactTop>
          <SiteFooter showContactLinks />
        </ShapedSection>
      </main>
    </>
  );
}

export const getStaticProps: GetStaticProps<TalksPageProps> = async () => {
  const items = await getPublishedProgram();

  return {
    props: {
      items,
    },
    revalidate: 86400,
  };
};
