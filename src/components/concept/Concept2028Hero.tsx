import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, Play } from 'lucide-react';
import { concept2028Data } from '@/data/concept-2028';
import { FlagWindow } from './FlagWindow';
import { LogoWindow } from './LogoWindow';

export type ConceptVariant = (typeof concept2028Data.variants)[number]['id'];

export interface Concept2028HeroProps {
  data: typeof concept2028Data;
  variant: ConceptVariant;
  onVariantChange: (variant: ConceptVariant) => void;
  onPlayFilm: () => void;
}

const label = 'text-xs font-bold uppercase tracking-widest';

export function Concept2028Hero({
  data,
  variant,
  onVariantChange,
  onPlayFilm,
}: Concept2028HeroProps): React.JSX.Element {
  const { hero, rewind, media, nav, variants } = data;
  const windowProps = {
    loopSrc: media.loopSrc,
    posterSrc: media.loopPoster,
    label: hero.wordmarkLabel,
    onActivate: onPlayFilm,
  };

  const kicker = (
    <div className={`flex flex-col gap-1 text-brand-gray-medium ${label}`}>
      <span>
        <b className="font-extrabold text-brand-gray-lightest">{hero.kicker}</b> · {hero.location}
      </span>
      <span>{hero.dates}</span>
    </div>
  );

  const headline = (
    <p className="font-extrabold leading-[0.92] tracking-tighter">
      {hero.headline.lead}
      <br />
      <span className="text-brand-yellow-main">{hero.headline.accent}</span>
    </p>
  );

  const filmButton = (
    <button
      type="button"
      onClick={onPlayFilm}
      className="hidden items-center gap-3.5 self-start justify-self-start rounded-2xl bg-brand-yellow-main py-3.5 pl-3.5 pr-5 text-left text-brand-black shadow-[6px_6px_0_var(--color-brand-blue)] transition-transform duration-300 -rotate-3 hover:-rotate-1 md:inline-flex"
    >
      <span className="grid size-11 place-items-center rounded-full bg-brand-black text-brand-yellow-main">
        <Play className="size-4 fill-current" aria-hidden="true" />
      </span>
      <span>
        <strong className="block font-extrabold leading-tight">{rewind.ctaLabel}</strong>
        <small className={`opacity-70 ${label}`}>{rewind.duration} · Sound on</small>
      </span>
    </button>
  );

  const rewindLink = (
    <a href="#rewind" className={`flex items-center gap-2 text-brand-gray-medium ${label}`}>
      <ArrowDown className="size-3.5" aria-hidden="true" />
      {rewind.kicker}: 2026 edition
    </a>
  );

  return (
    <section className="relative flex min-h-svh flex-col bg-surface-page text-brand-gray-lightest">
      <header className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-4 md:grid-cols-[1fr_auto_1fr] md:px-10">
        <Link href="/" aria-label="ZurichJS home" className="justify-self-start">
          <Image src="/images/logo/wordmark-white.svg" alt="" width={137} height={20} priority />
        </Link>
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
        <Link
          href={hero.notifyHref}
          className="justify-self-end rounded-full bg-brand-yellow-main px-4 py-2 text-sm font-extrabold text-brand-black"
        >
          {hero.notifyLabel}
        </Link>
      </header>

      <div
        role="group"
        aria-label="Concept variant"
        className="mx-4 flex gap-1 self-start rounded-full border border-divider-strong bg-surface-card p-1 text-xs font-bold md:mx-10"
      >
        {variants.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={variant === v.id}
            onClick={() => onVariantChange(v.id)}
            className={`rounded-full px-3 py-1.5 transition-colors ${
              variant === v.id ? 'bg-brand-gray-lightest text-brand-black' : 'text-brand-gray-light hover:text-brand-white'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {variant === 'logo' ? (
        <div className="flex flex-1 flex-col justify-center gap-6 px-4 pb-28 pt-6 md:gap-10 md:px-10 md:pb-10">
          <div className="md:flex md:justify-between md:[&>div]:flex-row md:[&>div]:gap-8">{kicker}</div>
          <LogoWindow {...windowProps} />
          <div className="grid items-end gap-7 md:grid-cols-[1fr_auto_1fr]">
            {filmButton}
            <div className="md:justify-self-center">{rewindLink}</div>
            <div className="-order-1 text-5xl md:order-none md:justify-self-end md:text-right md:text-[clamp(2.5rem,4.4vw,4.75rem)]">
              {headline}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid flex-1 items-center gap-8 px-4 pb-28 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16 md:px-10 md:pb-10">
          <FlagWindow {...windowProps} className="md:max-h-[72svh] md:max-w-[72svh] md:justify-self-end" />
          <div className="-order-1 flex flex-col gap-6 md:order-none md:gap-8">
            {kicker}
            <div className="text-6xl md:text-[clamp(3.5rem,7vw,8rem)]">{headline}</div>
            {filmButton}
            {rewindLink}
          </div>
        </div>
      )}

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
