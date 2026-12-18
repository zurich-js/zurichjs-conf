import { FilmSticker, Headline, Kicker, LoopVideo, RewindLink, type VariantHeroProps } from './hero-parts';
import { useVideoPreview } from './useVideoPreview';

const ease = 'duration-1000 ease-[cubic-bezier(.22,1,.36,1)]';

/**
 * E · The flag's diagonal cuts the whole hero. The lower-left half is the film
 * (blue duotone at rest, like the flag); hovering the film pulls the cut back so the
 * film takes most of the screen.
 */
export function DiagonalHero({ data, header, onPlayFilm }: VariantHeroProps): React.JSX.Element {
  const { live, rootRef, videoRef, handlers } = useVideoPreview<HTMLElement>();
  const { hero, rewind, media } = data;

  return (
    <section
      ref={rootRef}
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-surface-page text-brand-gray-lightest"
    >
      <LoopVideo
        media={media}
        videoRef={videoRef}
        className={`absolute inset-0 -z-20 h-full w-full object-cover transition-[filter] ${ease} ${
          live ? '' : 'grayscale contrast-125'
        }`}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 bg-brand-blue mix-blend-multiply transition-opacity ${ease} ${
          live ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 bg-surface-page transition-[clip-path] ${ease} ${
          live
            ? '[clip-path:polygon(0_0,100%_0,100%_56%,0_50%)] md:[clip-path:polygon(30%_0,100%_0,100%_75%)]'
            : '[clip-path:polygon(0_0,100%_0,100%_64%,0_48%)] md:[clip-path:polygon(0_0,100%_0,100%_100%)]'
        }`}
      />
      <button
        type="button"
        aria-label={hero.wordmarkLabel}
        onClick={onPlayFilm}
        {...handlers}
        className={`absolute inset-0 -z-10 transition-[clip-path] ${ease} focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-brand-yellow-main ${
          live
            ? '[clip-path:polygon(0_50%,100%_56%,100%_100%,0_100%)] md:[clip-path:polygon(0_0,30%_0,100%_75%,100%_100%,0_100%)]'
            : '[clip-path:polygon(0_48%,100%_64%,100%_100%,0_100%)] md:[clip-path:polygon(0_0,0_100%,100%_100%)]'
        }`}
      />
      {header}
      <div className="pointer-events-none flex flex-1 flex-col justify-between gap-10 px-4 pb-28 pt-8 md:px-10 md:pb-12 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <div
          className="flex flex-col gap-6 md:ml-auto md:max-w-[46%] md:items-end md:text-right">
          <Kicker hero={hero} className="md:items-end" />
          <Headline hero={hero} className="text-6xl md:text-[clamp(3.5rem,7vw,8rem)]" />
          <div className="hidden md:block">
            <RewindLink rewind={rewind} />
          </div>
        </div>
        <FilmSticker rewind={rewind} onPlayFilm={onPlayFilm} />
      </div>
    </section>
  );
}
