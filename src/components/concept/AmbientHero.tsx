import { FilmSticker, Headline, Kicker, LoopVideo, RewindLink, type VariantHeroProps } from './hero-parts';
import { LogoMask } from './LogoMask';
import { useVideoPreview } from './useVideoPreview';

const sheet = { rest: 0.84, live: 0.8 };

/**
 * C · The whole hero is the film, dimmed. The logo letters cut through the dim
 * layer, so they show the same footage at full brightness. Hovering the logo
 * eases the dim a little.
 */
export function AmbientHero({ data, header, suspended, onPlayFilm }: VariantHeroProps): React.JSX.Element {
  const { live, rootRef, videoRef, handlers } = useVideoPreview<HTMLElement>({ autoplay: true, suspended });
  const { hero, rewind, media } = data;

  return (
    <section
      ref={rootRef}
      {...handlers}
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-surface-page text-brand-gray-lightest"
    >
      <LoopVideo media={media} videoRef={videoRef} className="absolute inset-0 -z-10 h-full w-full object-cover" />
      {header}
      <div className="flex flex-1 flex-col justify-center gap-6 px-4 pb-28 pt-6 md:gap-10 md:px-10 md:pb-10">
        <Kicker hero={hero} className="relative z-10 md:flex-row md:gap-8 [&_span]:text-brand-gray-light" />
        <button
          type="button"
          aria-label={hero.wordmarkLabel}
          onClick={onPlayFilm}
          className="relative block w-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-brand-yellow-main"
        >
          <LogoMask
            layout="wide"
            live={live}
            letters="window"
            sheetOpacity={sheet}
            bleed
            outline
            className="pointer-events-none hidden md:block"
          />
          <LogoMask
            layout="stacked"
            live={live}
            letters="window"
            sheetOpacity={sheet}
            bleed
            outline
            className="pointer-events-none md:hidden"
          />
        </button>
        <div className="relative z-10 grid items-end gap-7 md:grid-cols-[1fr_auto_1fr]">
          <FilmSticker rewind={rewind} onPlayFilm={onPlayFilm} className="md:self-end" />
          <div className="hidden md:block md:justify-self-center [&_a]:text-brand-gray-light">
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
