import { Button, Heading, Kicker } from '@/components/atoms';
import { NewsletterForm } from '@/components/molecules/NewsletterForm';
import { edition } from '@/config/edition';
import { subscribeToNewsletter } from '@/lib/api/newsletter';

const subscribe = async (email: string): Promise<void> => {
  await subscribeToNewsletter({ email, source: 'other' });
};

/** Takes the place of the ticket section once the edition has ended. */
export function EditionEndedSection(): React.JSX.Element {
  return (
    <div className="mx-auto grid max-w-screen-lg gap-10 md:grid-cols-2 md:items-center">
      <div>
        <Kicker variant="light" className="mb-4">
          ZurichJS Conf {edition.year}
        </Kicker>
        <Heading level="h2" variant="light" className="text-xl font-bold leading-tight">
          Thank you for joining us
        </Heading>
        <p className="mt-6 text-base leading-7 text-brand-black">
          ZurichJS Conf {edition.year} took place from September 9 to 11, {edition.year} in Zurich. The
          speakers, talks, and workshops stay online here.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="black" asChild href="/talks">
            Browse the talks
          </Button>
          <Button variant="black" asChild href="/speakers">
            Meet the speakers
          </Button>
        </div>
      </div>
      <div className="rounded-3xl bg-brand-black p-6 text-brand-white md:p-8">
        <Heading level="h3" variant="dark" className="text-lg font-bold">
          Hear about the next edition
        </Heading>
        <p className="mb-6 mt-3 text-base text-brand-gray-light">
          Leave your email and we will write to you when it is announced.
        </p>
        <NewsletterForm ctaLabel="Sign up" onSubscribe={subscribe} privacyHref="/info/privacy-policy" />
      </div>
    </div>
  );
}
