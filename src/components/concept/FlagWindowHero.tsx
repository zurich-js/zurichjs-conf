import { FilmSticker, Headline, Kicker, LoopVideo, RewindLink, type VariantHeroProps } from './hero-parts';
import { useVideoPreview } from './useVideoPreview';

const ease = 'duration-700 ease-[cubic-bezier(.22,1,.36,1)]';

/**
 * B · The canton flag as a square window. At rest the blue half is a blue
 * duotone of the film; on engagement the white half folds into its corner.
 */
export function FlagWindowHero({ data, header, suspended, onPlayFilm }: VariantHeroProps): React.JSX.Element {
  const { live, rootRef, videoRef, handlers } = useVideoPreview<HTMLButtonElement>({ suspended });
  const { hero, rewind, media } = data;

  return (
    <section className="relative flex min-h-svh flex-col bg-surface-page text-brand-gray-lightest">
      {header}
      <div className="grid flex-1 items-center gap-6 px-4 pb-28 pt-6 md:grid-cols-[auto_minmax(0,1fr)] md:gap-16 md:px-10 md:pb-10">
        <button
          ref={rootRef}
          type="button"
          aria-label={hero.wordmarkLabel}
          onClick={onPlayFilm}
          {...handlers}
          className="relative isolate block aspect-square w-full max-w-[52svh] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-brand-yellow-main md:w-[min(72svh,50vw)] md:max-w-none md:justify-self-start"
        >
          <LoopVideo
            media={media}
            videoRef={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-[filter] ${ease} ${
              live ? '' : 'grayscale contrast-125'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute inset-0 bg-brand-blue mix-blend-multiply transition-opacity ${ease} ${
              live ? 'opacity-0' : 'opacity-100'
            }`}
            style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }}
          />
          <span
            aria-hidden="true"
            className={`absolute inset-0 bg-brand-white transition-[clip-path] ${ease}`}
            style={{
              clipPath: live ? 'polygon(82% 0, 100% 0, 100% 18%)' : 'polygon(0 0, 100% 0, 100% 100%)',
            }}
          />
        </button>
        <div className="-order-1 flex flex-col gap-6 md:order-none md:max-w-[40rem] md:gap-8">
          <Kicker hero={hero} />
          <Headline hero={hero} className="text-5xl md:text-[clamp(3.5rem,7vw,8rem)]" />
          <FilmSticker rewind={rewind} onPlayFilm={onPlayFilm} />
          <RewindLink rewind={rewind} />
        </div>
      </div>
    </section>
  );
}
