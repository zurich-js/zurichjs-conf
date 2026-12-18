import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowDown } from 'lucide-react';
import { useMotion } from '@/contexts/MotionContext';
import { FilmSticker, Headline, Kicker, LoopVideo, RewindLink, label, type VariantHeroProps } from './hero-parts';
import { LogoMask, zoomOrigin } from './LogoMask';
import { useVideoPreview } from './useVideoPreview';

const MAX_ZOOM = 90;

/**
 * D · Zoom-through. The logo is a window onto the film; scrolling dives into
 * the "i" until the film fills the screen, then the 2028 message lands on it.
 * Scroll progress goes to CSS variables (--p, --zoom) without re-rendering.
 */
export function ZoomHero({ data, header, suspended, onPlayFilm }: VariantHeroProps): React.JSX.Element {
  const { shouldAnimate } = useMotion();
  const { rootRef, videoRef } = useVideoPreview<HTMLElement>({ autoplay: true, suspended });
  const { hero, rewind, media } = data;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !shouldAnimate) return;
    let frame = 0;
    const update = (): void => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -rect.top / travel));
      root.style.setProperty('--p', p.toFixed(4));
      root.style.setProperty('--zoom', (1 + (MAX_ZOOM - 1) * p ** 2).toFixed(3));
      root.toggleAttribute('data-zoomed', p > 0.2);
      root.toggleAttribute('data-landed', p > 0.72);
    };
    const onScroll = (): void => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [rootRef, shouldAnimate]);

  const zoomStyle = (layout: 'wide' | 'stacked'): React.CSSProperties => ({
    transform: 'scale(var(--zoom, 1))',
    transformOrigin: zoomOrigin(layout),
  });
  const fadeOnScroll = 'opacity-[calc(1-var(--p,0)*8)]';

  return (
    <section
      ref={rootRef}
      className={`group relative bg-surface-page text-brand-gray-lightest ${shouldAnimate ? 'h-[280svh]' : 'min-h-svh'}`}
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <LoopVideo
          media={media}
          videoRef={videoRef}
          className="absolute inset-0 h-full w-full object-cover brightness-125"
        />
        <div className="relative z-20 opacity-[calc(1-var(--p,0)*5)] focus-within:opacity-100 group-data-zoomed:invisible">
          {header}
        </div>
        <div className="relative flex flex-1 flex-col justify-center gap-6 px-4 pb-28 md:gap-10 md:px-10 md:pb-10">
          <Kicker hero={hero} className={`relative z-10 md:flex-row md:gap-8 ${fadeOnScroll}`} />
          <button
            type="button"
            aria-label={hero.wordmarkLabel}
            onClick={onPlayFilm}
            className="relative block w-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-brand-yellow-main"
          >
            <LogoMask
              layout="wide"
              live={false}
              letters="window"
              bleed
              className="pointer-events-none hidden will-change-transform md:block"
              style={zoomStyle('wide')}
            />
            <LogoMask
              layout="stacked"
              live={false}
              letters="window"
              bleed
              className="pointer-events-none will-change-transform md:hidden"
              style={zoomStyle('stacked')}
            />
          </button>
          {shouldAnimate ? (
            <>
              <Headline hero={hero} className="sr-only" />
              <p
                aria-hidden="true"
                className={`relative z-10 flex items-center gap-2 text-brand-gray-medium ${label} ${fadeOnScroll}`}
              >
                <ArrowDown className="size-3.5 animate-bounce" />
                Scroll to step inside
              </p>
            </>
          ) : (
            <div className="relative z-10 flex flex-col gap-6">
              <Headline hero={hero} className="text-5xl md:text-7xl" />
              <FilmSticker rewind={rewind} onPlayFilm={onPlayFilm} />
              <RewindLink rewind={rewind} />
            </div>
          )}
        </div>
        {shouldAnimate && (
          <div className="pointer-events-none invisible absolute inset-x-0 bottom-0 z-10 flex flex-col gap-6 bg-gradient-to-t from-surface-page via-surface-page/80 to-transparent px-4 pb-28 pt-64 opacity-[calc((var(--p,0)-0.72)*4)] group-data-landed:visible md:flex-row md:items-end md:justify-between md:px-10 md:pb-12 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
            <div className="flex flex-col gap-4">
              <Kicker hero={hero} className="[&_span]:text-brand-gray-light" />
              <Headline hero={hero} as="p" className="text-6xl md:text-[clamp(3.5rem,7vw,8rem)]" />
            </div>
            <div className="flex flex-col items-start gap-4 md:items-end">
              <Link
                href={hero.notifyHref}
                className="inline-flex min-h-11 items-center rounded-full bg-brand-yellow-main px-5 text-sm font-extrabold text-brand-black md:hidden"
              >
                {hero.notifyLabel}
              </Link>
              <FilmSticker rewind={rewind} onPlayFilm={onPlayFilm} />
              <RewindLink rewind={rewind} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
