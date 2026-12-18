/**
 * Fixed SVG geometry for the ZURICHJS video wordmark, so it renders on the
 * server with no client-side measuring.
 *
 * Measured from src/pages/Figtree-VariableFont_wght.ttf at weight 800,
 * font-size 1000, letter-spacing -35: cap ink spans y -719..16, "ZURICHJS"
 * ink spans x 31..4660, "ZURICH" x 31..3520, "JS" x 0..1113.
 * Re-measure if the brand font changes. `textLength` pins each line's width,
 * so a fallback font squeezes to fit instead of overflowing.
 */

export interface WordmarkLine {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  textLength: number;
  /** Characters from this index on are the "JS" accent. */
  accentFrom: number;
}

export interface WordmarkLayout {
  viewBox: { x: number; y: number; width: number; height: number };
  lines: readonly WordmarkLine[];
}

const LETTER_SPACING_EM = -0.035;
const JS_SCALE = 3489 / 1113;

/** One line, for tablet and desktop. */
export const WIDE_LAYOUT: WordmarkLayout = {
  viewBox: { x: 31, y: -719, width: 4629, height: 735 },
  lines: [{ text: 'ZURICHJS', x: 0, y: 0, fontSize: 1000, textLength: 4650, accentFrom: 6 }],
};

/** "ZURICH" over a giant "JS", both the same width, for phones. */
export const STACKED_LAYOUT: WordmarkLayout = {
  viewBox: { x: 31, y: -719, width: 3489, height: 3097 },
  lines: [
    { text: 'ZURICH', x: 0, y: 0, fontSize: 1000, textLength: 3547, accentFrom: 6 },
    {
      text: 'JS',
      x: 31,
      y: 76 + Math.round(719 * JS_SCALE),
      fontSize: Math.round(1000 * JS_SCALE),
      textLength: Math.round(1103 * JS_SCALE),
      accentFrom: 0,
    },
  ],
};

export const wordmarkLetterSpacing = (fontSize: number): number => fontSize * LETTER_SPACING_EM;
