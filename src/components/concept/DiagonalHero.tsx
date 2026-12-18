import { FilmSticker, Headline, Kicker, LoopVideo, RewindLink, type VariantHeroProps } from './hero-parts';
import { useVideoPreview } from './useVideoPreview';

const ease = 'duration-1000 ease-[cubic-bezier(.22,1,.36,1)]';

// Each pair of clip-paths has matching point counts so CSS can animate between them.
// Phones floor the cut in rem so short screens keep the headline on the dark panel.
const panelClip = {
  rest: '[clip-path:polygon(0_0,100%_0,100%_max(64%,26rem),0_max(48%,23rem))] md:[clip-path:polygon(0_0,100%_0,100%_100%)]',
  live: '[clip-path:polygon(0_0,100%_0,100%_max(56%,26rem),0_max(50%,23rem))] md:[clip-path:polygon(30%_0,100%_0,100%_75%)]',
};
const filmClip = {
  rest: '[clip-path:polygon(0_max(48%,23rem),100%_max(64%,26rem),100%_100%,0_100%)] md:[clip-path:polygon(0_0,0_0,100%_100%,100%_100%,0_100%)]',
  live: '[clip-path:polygon(0_max(50%,23rem),100%_max(56%,26rem),100%_100%,0_100%)] md:[clip-path:polygon(0_0,30%_0,100%_75%,100%_100%,0_100%)]',
};

/**
 * E · The flag's diagonal cuts the whole hero. The lower-left half is the film
 * (blue duotone at rest, like the flag); hovering the film pulls the cut back so the
 * film takes most of the screen. Touch screens play the duotone in view.
 */
export function DiagonalHero({ data, header, suspended, onPlayFilm }: VariantHeroProps): React.JSX.Element {
  const { live, rootRef, videoRef, handlers } = useVideoPreview<HTMLElement>({
    liveOnView: false,
    suspended,
    pauseDelay: 1000,
  });
  const { hero, rewind, media } = data;
  const state = live ? 'live' : 'rest';

  return (
    <section
      ref={rootRef}
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-surface-page text-brand-gray-lightest"
    >
      <LoopVideo
        media={media}
        videoRef={videoRef}
        className={`absolute inset-0 -z-20 h-full w-full object-cover ${live ? '' : 'grayscale contrast-125'}`}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 bg-brand-blue mix-blend-multiply transition-opacity ${ease} ${
          live ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 bg-surface-page transition-[clip-path] ${ease} ${panelClip[state]}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-surface-page/70 to-transparent transition-opacity ${ease} ${
          live ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {header}
      <button
        type="button"
        aria-label={hero.wordmarkLabel}
        onClick={onPlayFilm}
        {...handlers}
        className={`peer absolute inset-0 -z-10 transition-[clip-path] ${ease} focus-visible:outline-none ${filmClip[state]}`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 hidden ring-4 ring-inset ring-brand-yellow-main peer-focus-visible:block"
      />
      <div className="pointer-events-none flex flex-1 flex-col justify-between gap-10 px-4 pb-28 pt-8 md:px-10 md:pb-12 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <div className="flex flex-col gap-6 md:ml-auto md:max-w-[46%] md:items-end md:text-right">
          <Kicker hero={hero} className="md:items-end" />
          <Headline hero={hero} className="text-6xl md:text-[clamp(3.5rem,7vw,8rem)]" />
          <div className="hidden md:block">
            <RewindLink rewind={rewind} />
          </div>
        </div>
        <div className="self-start" onPointerEnter={handlers.onPointerEnter} onPointerLeave={handlers.onPointerLeave}>
          <FilmSticker rewind={rewind} onPlayFilm={onPlayFilm} />
        </div>
      </div>
    </section>
  );
}
