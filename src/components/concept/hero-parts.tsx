import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, Pause, Play } from 'lucide-react';
import { useMotion } from '@/contexts/MotionContext';
import { concept2028Data } from '@/data/concept-2028';

export type ConceptData = typeof concept2028Data;
export type ConceptVariant = ConceptData['variants'][number]['id'];

/** What every variant's hero receives. */
export interface VariantHeroProps {
  data: ConceptData;
  header: React.ReactNode;
  /** Preview videos must not play: the film dialog is open or the viewer paused motion. */
  suspended: boolean;
  onPlayFilm: () => void;
}

export const label = 'text-xs font-bold uppercase tracking-widest';

interface HeroHeaderProps {
  data: ConceptData;
  variant: ConceptVariant;
  videoPaused: boolean;
  /** Set when the viewer just switched variant, so focus returns to the switcher after the hero remounts. */
  refocusSwitcher: React.RefObject<boolean>;
  onVariantChange: (variant: ConceptVariant) => void;
  onToggleVideo: () => void;
}

export function HeroHeader({
  data,
  variant,
  videoPaused,
  refocusSwitcher,
  onVariantChange,
  onToggleVideo,
}: HeroHeaderProps): React.JSX.Element {
  const { nav, hero, variants } = data;
  const { shouldAnimate } = useMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const active = scroller?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!scroller || !active) return;
    scroller.scrollLeft = active.offsetLeft - (scroller.clientWidth - active.offsetWidth) / 2;
    if (refocusSwitcher.current) {
      refocusSwitcher.current = false;
      active.focus({ preventScroll: true });
    }
  }, [refocusSwitcher]);

  return (
    <div className="relative z-20 flex flex-col gap-3">
      <header role="banner" className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 pt-4 md:grid-cols-[1fr_auto_1fr] md:px-10">
        <Link href="/" aria-label="ZurichJS home" className="justify-self-start">
          <Image src="/images/logo/wordmark-white.svg" alt="" width={137} height={20} priority className="w-28 md:w-auto" />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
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
        <div className="flex items-center gap-2 justify-self-end">
          {shouldAnimate && (
            <button
              type="button"
              aria-pressed={videoPaused}
              onClick={onToggleVideo}
              className="grid size-11 place-items-center rounded-full border border-divider-strong text-brand-gray-lightest transition-colors hover:bg-surface-card focus-visible:outline-2 focus-visible:outline-brand-yellow-main"
            >
              {videoPaused ? (
                <Play className="size-4 fill-current" aria-hidden="true" />
              ) : (
                <Pause className="size-4 fill-current" aria-hidden="true" />
              )}
              <span className="sr-only">Pause background video</span>
            </button>
          )}
          <Link
            href={hero.notifyHref}
            className="inline-flex min-h-11 items-center rounded-full bg-brand-yellow-main px-4 text-sm font-extrabold text-brand-black"
          >
            {hero.notifyLabel}
          </Link>
        </div>
      </header>
      <div
        ref={scrollerRef}
        className="relative overflow-x-auto px-4 [mask-image:linear-gradient(to_right,#000_85%,transparent)] md:px-10 md:[mask-image:none]"
      >
        <div
          role="group"
          aria-label="Concept variant"
          className="inline-flex gap-1 rounded-full border border-divider-strong bg-surface-card/90 p-1 text-xs font-bold backdrop-blur"
        >
          {variants.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={variant === v.id}
              onClick={() => onVariantChange(v.id)}
              className={`whitespace-nowrap rounded-full px-3 py-2.5 transition-colors md:py-1.5 ${
                variant === v.id
                  ? 'bg-brand-gray-lightest text-brand-black'
                  : 'text-brand-gray-light hover:text-brand-white'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Kicker({ hero, className = '' }: { hero: ConceptData['hero']; className?: string }): React.JSX.Element {
  return (
    <div className={`flex flex-col gap-1 text-brand-gray-medium ${label} ${className}`}>
      <span>
        <b className="font-extrabold text-brand-gray-lightest">{hero.kicker}</b> · {hero.location}
      </span>
      <span>{hero.dates}</span>
    </div>
  );
}

interface HeadlineProps {
  hero: ConceptData['hero'];
  /** The page's one h1. Use 'p' for a decorative repeat, which is also hidden from assistive tech. */
  as?: 'h1' | 'p';
  className?: string;
}

export function Headline({ hero, as: Tag = 'h1', className = '' }: HeadlineProps): React.JSX.Element {
  return (
    <Tag aria-hidden={Tag === 'p' || undefined} className={`font-extrabold leading-[0.92] tracking-tighter ${className}`}>
      <span className="sr-only">{hero.kicker}: </span>
      {hero.headline.lead}
      <br />
      <span className="text-brand-yellow-main">{hero.headline.accent}</span>
    </Tag>
  );
}

interface FilmButtonProps {
  rewind: ConceptData['rewind'];
  onPlayFilm: () => void;
}

/** Tilted "sticker" CTA, desktop only; phones get the docked bar instead. */
export function FilmSticker({
  rewind,
  onPlayFilm,
  className = 'self-start',
}: FilmButtonProps & { className?: string }): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onPlayFilm}
      className={`hidden items-center gap-3.5 justify-self-start rounded-2xl bg-brand-yellow-main py-3.5 pl-3.5 pr-5 text-left text-brand-black shadow-[6px_6px_0_var(--color-brand-blue)] transition-transform duration-300 -rotate-3 hover:-rotate-1 md:inline-flex ${className}`}
    >
      <span className="grid size-11 place-items-center rounded-full bg-brand-black text-brand-yellow-main">
        <Play className="size-4 fill-current" aria-hidden="true" />
      </span>
      <span>
        <strong className="block whitespace-nowrap font-extrabold leading-tight">{rewind.ctaLabel}</strong>
        <small className={`opacity-70 ${label}`}>{rewind.duration} · Sound on</small>
      </span>
    </button>
  );
}

export function RewindLink({ rewind }: { rewind: ConceptData['rewind'] }): React.JSX.Element {
  return (
    <a href="#rewind" className={`flex min-h-11 items-center gap-2 text-brand-gray-medium ${label}`}>
      <ArrowDown className="size-3.5" aria-hidden="true" />
      {rewind.kicker}: 2026 edition
    </a>
  );
}

/** Phones only. Slides away once the Rewind section (which has its own film buttons) reaches the screen. */
export function MobileFilmDock({ rewind, onPlayFilm }: FilmButtonProps): React.JSX.Element {
  const [away, setAway] = useState(false);

  useEffect(() => {
    const rewindSection = document.getElementById('rewind');
    if (!rewindSection) return;
    const observer = new IntersectionObserver(([entry]) =>
      setAway(entry.isIntersecting || entry.boundingClientRect.top < 0),
    );
    observer.observe(rewindSection);
    return () => observer.disconnect();
  }, []);

  return (
    <button
      type="button"
      onClick={onPlayFilm}
      inert={away}
      className={`fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 flex items-center justify-between rounded-2xl bg-brand-yellow-main py-2.5 pl-5 pr-2.5 text-left font-extrabold text-brand-black transition-transform duration-500 md:hidden ${
        away ? 'translate-y-[150%]' : ''
      }`}
    >
      <span>
        <small className={`block opacity-65 ${label}`}>{rewind.kicker}</small>
        {rewind.ctaLabel} · {rewind.duration}
      </span>
      <span className="grid size-11 place-items-center rounded-xl bg-brand-black text-brand-yellow-main">
        <Play className="size-4 fill-current" aria-hidden="true" />
      </span>
    </button>
  );
}

/** Muted, looping, decorative preview video. */
export function LoopVideo({
  media,
  videoRef,
  className,
}: {
  media: ConceptData['media'];
  videoRef: React.RefObject<HTMLVideoElement | null>;
  className: string;
}): React.JSX.Element {
  const { shouldAnimate } = useMotion();
  return (
    <video
      ref={videoRef}
      muted
      loop
      playsInline
      preload={shouldAnimate ? 'metadata' : 'none'}
      poster={media.loopPoster}
      aria-hidden="true"
      tabIndex={-1}
      className={className}
    >
      <source src={media.loopSrc} type="video/mp4" />
    </video>
  );
}
