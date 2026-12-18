import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, Play } from 'lucide-react';
import { concept2028Data } from '@/data/concept-2028';
import { VideoWordmark } from './VideoWordmark';

export interface Concept2028HeroProps {
  data: typeof concept2028Data;
  onPlayFilm: () => void;
}

const label = 'text-xs font-bold uppercase tracking-widest';
const tab = 'text-xxs font-extrabold uppercase tracking-widest';

export function Concept2028Hero({ data, onPlayFilm }: Concept2028HeroProps): React.JSX.Element {
  const { hero, rewind, media, nav } = data;

  return (
    <section className="relative flex min-h-svh flex-col bg-surface-page text-brand-gray-lightest">
      <header className="grid grid-cols-[auto_1fr_auto] items-center px-4 py-4 md:grid-cols-[1fr_auto_1fr] md:px-10">
        <nav aria-label="Concept" className="hidden md:block">
          <ul className={`flex gap-7 ${label}`}>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="opacity-70 transition-opacity hover:opacity-100">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link href="/" aria-label="ZurichJS home" className="md:justify-self-center">
          <Image src="/images/logo/square.svg" alt="" width={36} height={36} priority />
        </Link>
        <Link
          href={hero.notifyHref}
          className="justify-self-end rounded-full bg-brand-yellow-main px-4 py-2 text-sm font-extrabold text-brand-black"
        >
          {hero.notifyLabel}
        </Link>
      </header>

      <div className="flex flex-1 flex-col justify-center gap-5 px-4 pb-28 md:gap-8 md:px-10 md:pb-10">
        <div className={`flex flex-col gap-1 text-brand-gray-medium md:flex-row md:justify-between ${label}`}>
          <span>
            <b className="font-extrabold text-brand-gray-lightest">{hero.kicker}</b> · {hero.location}
          </span>
          <span>{hero.dates}</span>
        </div>

        <VideoWordmark
          loopSrc={media.loopSrc}
          posterSrc={media.loopPoster}
          label={hero.wordmarkLabel}
          onActivate={onPlayFilm}
        />

        <div className="grid items-end gap-7 md:grid-cols-[1fr_auto_1fr]">
          <button
            type="button"
            onClick={onPlayFilm}
            className="hidden items-center gap-3.5 justify-self-start rounded-2xl bg-brand-yellow-main py-3.5 pl-3.5 pr-5 text-left text-brand-black shadow-[6px_6px_0_var(--color-brand-blue)] transition-transform duration-300 -rotate-3 hover:-rotate-1 md:inline-flex"
          >
            <span className="grid size-11 place-items-center rounded-full bg-brand-black text-brand-yellow-main">
              <Play className="size-4 fill-current" aria-hidden="true" />
            </span>
            <span>
              <strong className="block font-extrabold leading-tight">{rewind.ctaLabel}</strong>
              <small className={`opacity-70 ${label}`}>{rewind.duration} · Sound on</small>
            </span>
          </button>
          <a href="#rewind" className={`flex items-center gap-2 text-brand-gray-medium md:justify-self-center ${label}`}>
            <ArrowDown className="size-3.5" aria-hidden="true" />
            {rewind.kicker}: 2026 edition
          </a>
          <p className="-order-1 text-5xl font-extrabold leading-[0.92] tracking-tighter md:order-none md:justify-self-end md:text-right md:text-[clamp(2.5rem,4.4vw,4.75rem)]">
            {hero.headline.lead}
            <br />
            <span className="text-brand-yellow-main">{hero.headline.accent}</span>
          </p>
        </div>
      </div>

      <span
        className={`absolute left-0 top-1/2 hidden -translate-y-1/2 rotate-180 bg-brand-yellow-main px-1.5 py-3 text-brand-black [writing-mode:vertical-rl] md:block ${tab}`}
      >
        {hero.hint}
      </span>
      <span
        className={`absolute right-0 top-1/2 hidden -translate-y-1/2 bg-brand-orange px-1.5 py-3 text-brand-white [writing-mode:vertical-rl] md:block ${tab}`}
      >
        {hero.edgeTab}
      </span>

      <button
        type="button"
        onClick={onPlayFilm}
        className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-10 flex items-center justify-between rounded-2xl bg-brand-yellow-main py-2.5 pl-5 pr-2.5 text-left font-extrabold text-brand-black md:hidden"
      >
        <span>
          <small className={`block opacity-65 ${label}`}>{rewind.kicker}</small>
          {rewind.ctaLabel} · {rewind.duration}
        </span>
        <span className="grid size-11 place-items-center rounded-xl bg-brand-black text-brand-yellow-main">
          <Play className="size-4 fill-current" aria-hidden="true" />
        </span>
      </button>
    </section>
  );
}
