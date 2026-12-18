import { FilmSticker, Headline, Kicker, LoopVideo, RewindLink, type VariantHeroProps } from './hero-parts';
import { LogoMask } from './LogoMask';
import { useVideoPreview } from './useVideoPreview';

/** A · The full logo as a window: solid at rest, the film shows through on hover. */
export function LogoWindowHero({ data, header, suspended, onPlayFilm }: VariantHeroProps): React.JSX.Element {
  const { live, rootRef, videoRef, handlers } = useVideoPreview<HTMLButtonElement>({ suspended });
  const { hero, rewind, media } = data;

  return (
    <section className="relative flex min-h-svh flex-col bg-surface-page text-brand-gray-lightest">
      {header}
      <div className="flex flex-1 flex-col justify-center gap-6 px-4 pb-28 pt-6 md:gap-10 md:px-10 md:pb-10">
        <Kicker hero={hero} className="relative z-10 md:flex-row md:gap-8" />
        <button
          ref={rootRef}
          type="button"
          aria-label={hero.wordmarkLabel}
          onClick={onPlayFilm}
          {...handlers}
          className="relative isolate block w-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-brand-yellow-main"
        >
          <LoopVideo
            media={media}
            videoRef={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-[filter] duration-700 ${
              live ? '' : 'grayscale brightness-150 contrast-90'
            }`}
          />
          <LogoMask layout="wide" live={live} letters="solid" className="hidden md:block" />
          <LogoMask layout="stacked" live={live} letters="solid" className="md:hidden" />
        </button>
        <div className="relative z-10 grid items-end gap-7 md:grid-cols-[1fr_auto_1fr]">
          <FilmSticker rewind={rewind} onPlayFilm={onPlayFilm} className="md:self-end" />
          <div className="hidden md:block md:justify-self-center">
            <RewindLink rewind={rewind} />
          </div>
          <Headline
            hero={hero}
            className="-order-1 text-5xl md:order-none md:justify-self-end md:text-right md:text-[clamp(2.5rem,5.2vw,7rem)]"
          />
        </div>
      </div>
    </section>
  );
}
