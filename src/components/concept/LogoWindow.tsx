import { LOGO_FLAG, LOGO_GLYPHS } from './logo-paths';
import { useVideoPreview } from './useVideoPreview';

export interface LogoWindowProps {
  loopSrc: string;
  posterSrc: string;
  label: string;
  onActivate: () => void;
}

interface LogoLayout {
  viewBox: string;
  /** Transform for the flag plus "JS" group. */
  flagJs: string;
}

const JS_GLYPHS = new Set(['J', 'S']);
const JS_SHIFT = LOGO_FLAG.size + 16.55 - 212.15; // pull "JS" in next to the flag, logo spacing kept
const STACK_SCALE = 152.15 / (LOGO_FLAG.size + 16.55 + 58.81); // flag+JS row as wide as "Zurich"

/** The logo exactly as drawn, for tablet and desktop. */
const WIDE: LogoLayout = { viewBox: '0 0 271 40.5', flagJs: '' };

/** "Zurich" over flag + "JS" at equal width, for phones. */
const STACKED: LogoLayout = {
  viewBox: '57 0 152.2 99.5',
  flagJs: `translate(57.01 46) scale(${STACK_SCALE})`,
};

/**
 * The full ZurichJS logo as a window onto the film. The letters are cut out of
 * the page; the flag keeps its white half and tints the video blue in the other.
 */
export function LogoWindow({ loopSrc, posterSrc, label, onActivate }: LogoWindowProps): React.JSX.Element {
  const { live, rootRef, videoRef, handlers } = useVideoPreview<HTMLButtonElement>();

  return (
    <button
      ref={rootRef}
      type="button"
      aria-label={label}
      onClick={onActivate}
      {...handlers}
      className="relative isolate block w-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-brand-yellow-main"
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
        className={`absolute inset-0 h-full w-full object-cover transition-[filter] duration-700 ${
          live ? '' : 'grayscale contrast-125'
        }`}
      >
        <source src={loopSrc} type="video/mp4" />
      </video>
      <LogoSvg layout={WIDE} live={live} className="hidden md:block" />
      <LogoSvg layout={STACKED} live={live} className="md:hidden" />
    </button>
  );
}

interface LogoSvgProps {
  layout: LogoLayout;
  live: boolean;
  className: string;
}

function LogoSvg({ layout, live, className }: LogoSvgProps): React.JSX.Element {
  const maskId = `logo-holes-${layout === WIDE ? 'wide' : 'stacked'}`;
  const sheet = { x: -10, y: -10, width: 300, height: 130 };
  const zurich = LOGO_GLYPHS.filter((g) => !JS_GLYPHS.has(g.id));
  const js = LOGO_GLYPHS.filter((g) => JS_GLYPHS.has(g.id));
  const jsTransform = layout === STACKED ? `translate(${JS_SHIFT} 0)` : '';

  const glyphs = (solid: boolean, offset: number, list: typeof LOGO_GLYPHS): React.JSX.Element[] =>
    list.map((glyph, i) => (
      <path
        key={glyph.id}
        d={glyph.d}
        fill={solid ? 'var(--color-brand-gray-lightest)' : 'black'}
        style={
          solid
            ? {
                fillOpacity: live ? 0 : 1,
                transition: 'fill-opacity 500ms cubic-bezier(.22,1,.36,1)',
                transitionDelay: `${(offset + i) * 50}ms`,
              }
            : undefined
        }
      />
    ));

  const rows = (solid: boolean): React.JSX.Element => (
    <>
      <g>{glyphs(solid, 0, zurich)}</g>
      <g transform={layout.flagJs}>
        {solid ? (
          <>
            <path d={LOGO_FLAG.blue} fill="var(--color-brand-blue)" style={{ mixBlendMode: 'multiply' }} />
            <path d={LOGO_FLAG.white} fill="var(--color-brand-white)" />
          </>
        ) : (
          <path d={LOGO_FLAG.blue} fill="black" />
        )}
        <g transform={jsTransform}>{glyphs(solid, zurich.length, js)}</g>
      </g>
    </>
  );

  return (
    <svg viewBox={layout.viewBox} aria-hidden="true" className={`relative h-auto w-full ${className}`}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" {...sheet}>
          <rect {...sheet} fill="white" />
          {rows(false)}
        </mask>
      </defs>
      <rect {...sheet} fill="var(--color-surface-page)" mask={`url(#${maskId})`} />
      {rows(true)}
    </svg>
  );
}
