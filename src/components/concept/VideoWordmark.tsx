import { useEffect, useId, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Play } from 'lucide-react';
import { useMotion } from '@/contexts/MotionContext';
import {
  STACKED_LAYOUT,
  WIDE_LAYOUT,
  wordmarkLetterSpacing,
  type WordmarkLayout,
} from './wordmark-geometry';

export interface VideoWordmarkProps {
  loopSrc: string;
  posterSrc: string;
  label: string;
  className?: string;
  onActivate: () => void;
}

/**
 * Giant ZURICHJS wordmark that works as a window onto a muted video loop.
 * Pointer devices preview on hover, touch devices while the wordmark is on
 * screen, keyboards on focus. Activating it opens the full film.
 */
export function VideoWordmark({
  loopSrc,
  posterSrc,
  label,
  className = '',
  onActivate,
}: VideoWordmarkProps): React.JSX.Element {
  const { shouldAnimate } = useMotion();
  const [live, setLive] = useState(false);
  const rootRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (live && shouldAnimate) video.play().catch(() => undefined);
    else video.pause();
  }, [live, shouldAnimate]);

  // Touch screens cannot hover, so preview while the wordmark is in view.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => setLive(entry.intersectionRatio >= 0.6),
      { threshold: [0, 0.6, 1] },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const moveCursor = (event: PointerEvent<HTMLButtonElement>): void => {
    cursorRef.current?.style.setProperty('--x', `${event.clientX}px`);
    cursorRef.current?.style.setProperty('--y', `${event.clientY}px`);
  };

  return (
    <button
      ref={rootRef}
      type="button"
      aria-label={label}
      onClick={onActivate}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        moveCursor(e);
        setLive(true);
      }}
      onPointerMove={(e) => e.pointerType === 'mouse' && moveCursor(e)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setLive(false)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && setLive(true)}
      onBlur={() => setLive(false)}
      className={`group relative isolate block w-full cursor-pointer pointer-fine:cursor-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-brand-yellow-main ${className}`}
    >
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="metadata"
        poster={posterSrc}
        aria-hidden="true"
        tabIndex={-1}
        className={`absolute inset-0 h-full w-full object-cover transition-[filter] duration-500 ${
          live ? '' : 'grayscale contrast-[1.6] brightness-[1.35]'
        }`}
      >
        <source src={loopSrc} type="video/mp4" />
      </video>
      <span
        aria-hidden="true"
        className={`absolute inset-0 bg-brand-yellow-main mix-blend-multiply transition-opacity duration-500 ${
          live ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <WordmarkSvg layout={WIDE_LAYOUT} live={live} className="hidden md:block" />
      <WordmarkSvg layout={STACKED_LAYOUT} live={live} className="md:hidden" />
      <span
        ref={cursorRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-20 -ml-12 -mt-12 hidden size-24 place-items-center rounded-full bg-brand-yellow-main text-xs font-extrabold uppercase tracking-widest text-brand-black transition-transform duration-300 pointer-fine:grid ${
          live ? 'scale-100' : 'scale-0'
        }`}
        style={{ translate: 'var(--x, -200px) var(--y, -200px)' }}
      >
        <span className="flex items-center gap-1.5">
          <Play className="size-3 fill-current" aria-hidden="true" />
          Play
        </span>
      </span>
    </button>
  );
}

interface WordmarkSvgProps {
  layout: WordmarkLayout;
  live: boolean;
  className: string;
}

/** Page-coloured sheet with letter-shaped holes, plus the solid letters on top. */
function WordmarkSvg({ layout, live, className }: WordmarkSvgProps): React.JSX.Element {
  const maskId = `wordmark-holes-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { x, y, width, height } = layout.viewBox;
  const sheet = { x: x - 10, y: y - 10, width: width + 20, height: height + 20 };
  let letterIndex = 0;

  const renderLine = (line: WordmarkLayout['lines'][number], solid: boolean): React.JSX.Element => (
    <text
      key={line.text}
      x={line.x}
      y={line.y}
      fontSize={line.fontSize}
      fontWeight={800}
      letterSpacing={wordmarkLetterSpacing(line.fontSize)}
      textLength={line.textLength}
      lengthAdjust="spacingAndGlyphs"
      style={{ fontFamily: 'var(--font-figtree), sans-serif' }}
      fill={solid ? 'var(--color-brand-gray-lightest)' : 'black'}
    >
      {[...line.text].map((char, i) => {
        if (!solid) return <tspan key={i}>{char}</tspan>;
        const isAccent = i >= line.accentFrom;
        const order = letterIndex++;
        return (
          <tspan
            key={i}
            fillOpacity={isAccent || live ? 0 : 1}
            style={{ transition: 'fill-opacity 450ms cubic-bezier(.22,1,.36,1)', transitionDelay: `${order * 45}ms` }}
          >
            {char}
          </tspan>
        );
      })}
    </text>
  );

  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      aria-hidden="true"
      className={`relative h-auto w-full overflow-visible ${className}`}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" {...sheet}>
          <rect {...sheet} fill="white" />
          {layout.lines.map((line) => renderLine(line, false))}
        </mask>
      </defs>
      <rect {...sheet} fill="var(--color-surface-page)" mask={`url(#${maskId})`} />
      {layout.lines.map((line) => renderLine(line, true))}
    </svg>
  );
}
