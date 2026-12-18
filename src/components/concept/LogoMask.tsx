import { useId } from 'react';
import type { CSSProperties } from 'react';
import { LOGO_FLAG, LOGO_GLYPHS } from './logo-paths';

export type LogoLayoutId = 'wide' | 'stacked';

interface LogoLayout {
  viewBox: { x: number; y: number; width: number; height: number };
  /** Transform for the flag plus "JS" group. */
  flagJs: string;
  jsShift: string;
}

const JS_GLYPHS = new Set(['J', 'S']);
const JS_SHIFT = LOGO_FLAG.size + 16.55 - 212.15; // pull "JS" in next to the flag, logo spacing kept
const STACK_SCALE = 152.15 / (LOGO_FLAG.size + 16.55 + 58.81); // flag+JS row as wide as "Zurich"

const LAYOUTS: Record<LogoLayoutId, LogoLayout> = {
  /** The logo exactly as drawn, for tablet and desktop. */
  wide: { viewBox: { x: 0, y: 0, width: 271, height: 40.5 }, flagJs: '', jsShift: '' },
  /** "Zurich" over flag + "JS" at equal width, for phones. */
  stacked: {
    viewBox: { x: 57, y: 0, width: 152.2, height: 99.5 },
    flagJs: `translate(57.01 46) scale(${STACK_SCALE})`,
    jsShift: `translate(${JS_SHIFT} 0)`,
  },
};

/** Centre of the "i" stem, the point a zoom-through dives into. */
const I_STEM = { x: 145.6, y: 25.8 };

export function zoomOrigin(layout: LogoLayoutId): string {
  const { x, y, width, height } = LAYOUTS[layout].viewBox;
  return `${((I_STEM.x - x) / width) * 100}% ${((I_STEM.y - y) / height) * 100}%`;
}

export interface LogoMaskProps {
  layout: LogoLayoutId;
  live: boolean;
  /** `solid`: letters are filled at rest and open up when live. `window`: always open. */
  letters: 'solid' | 'window';
  /** Opacity of the page-coloured sheet around the letters, at rest and when live. */
  sheetOpacity?: { rest: number; live: number };
  /** Extend the sheet far past the logo so it covers its whole (clipped) container. */
  bleed?: boolean;
  /** Hairline around the letters, for when the sheet is translucent. */
  outline?: boolean;
  className?: string;
  style?: CSSProperties;
}

const ease = 'cubic-bezier(.22,1,.36,1)';

/**
 * The ZurichJS logo, drawn from its own vectors, cut out of a page-coloured
 * sheet. Whatever sits behind it (a video) shows through the letters and the
 * flag's blue half.
 */
export function LogoMask({
  layout: layoutId,
  live,
  letters,
  sheetOpacity = { rest: 1, live: 1 },
  bleed = false,
  outline = false,
  className = '',
  style,
}: LogoMaskProps): React.JSX.Element {
  const maskId = `logo-holes-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const layout = LAYOUTS[layoutId];
  const { x, y, width, height } = layout.viewBox;
  // Bleed only has to cover the hero at scale 1; zooming only enlarges it.
  const pad = bleed ? 600 : 2;
  const sheet = { x: x - pad, y: y - pad, width: width + pad * 2, height: height + pad * 2 };
  const zurich = LOGO_GLYPHS.filter((g) => !JS_GLYPHS.has(g.id));
  const js = LOGO_GLYPHS.filter((g) => JS_GLYPHS.has(g.id));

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
                transition: `fill-opacity 500ms ${ease}`,
                transitionDelay: live ? `${(offset + i) * 50}ms` : '0ms',
              }
            : undefined
        }
      />
    ));

  const rows = (solid: boolean): React.JSX.Element => (
    <>
      {(!solid || letters === 'solid') && <g>{glyphs(solid, 0, zurich)}</g>}
      <g transform={layout.flagJs}>
        {solid ? (
          <>
            <path d={LOGO_FLAG.blue} fill="var(--color-brand-blue)" style={{ mixBlendMode: 'multiply' }} />
            <path d={LOGO_FLAG.white} fill="var(--color-brand-white)" />
          </>
        ) : (
          <path d={LOGO_FLAG.blue} fill="black" />
        )}
        {(!solid || letters === 'solid') && <g transform={layout.jsShift}>{glyphs(solid, zurich.length, js)}</g>}
      </g>
    </>
  );

  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      aria-hidden="true"
      className={`relative h-auto w-full overflow-visible ${className}`}
      style={style}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" {...sheet}>
          <rect {...sheet} fill="white" />
          {rows(false)}
        </mask>
      </defs>
      <rect
        {...sheet}
        fill="var(--color-surface-page)"
        mask={`url(#${maskId})`}
        style={{ fillOpacity: live ? sheetOpacity.live : sheetOpacity.rest, transition: `fill-opacity 700ms ${ease}` }}
      />
      {rows(true)}
      {outline && (
        <g fill="none" stroke="var(--color-brand-gray-lightest)" strokeOpacity={live ? 0.85 : 0.55} strokeWidth={0.3}>
          {zurich.map((g) => <path key={g.id} d={g.d} />)}
          <g transform={layout.flagJs}>
            <g transform={layout.jsShift}>{js.map((g) => <path key={g.id} d={g.d} />)}</g>
          </g>
        </g>
      )}
    </svg>
  );
}
