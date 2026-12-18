/**
 * ZurichJS Conf 2028 landing page concept (/concept/2028).
 * Exploratory design: copy is placeholder until 2028 dates and venue are set.
 */

export const concept2028Data = {
  seo: {
    title: 'ZurichJS Conf 2028 (concept)',
    description: 'Design concept for the ZurichJS Conf 2028 landing page.',
  },
  nav: [
    { label: 'Speak', href: '/cfp' },
    { label: 'Sponsor', href: '/sponsorship' },
    { label: 'About', href: '/about' },
  ],
  hero: {
    kicker: 'ZurichJS Conf 2028',
    location: 'Zürich, Switzerland',
    dates: 'Dates announced soon',
    wordmarkLabel: 'Play the ZurichJS Conf 2026 film with sound',
    headline: { lead: 'See you in', accent: '2028.' },
    notifyLabel: 'Get notified',
    notifyHref: '#notify',
  },
  variants: [
    { id: 'logo', label: 'A · Logo window' },
    { id: 'flag', label: 'B · Flag window' },
    { id: 'ambient', label: 'C · Ambient' },
    { id: 'zoom', label: 'D · Zoom-through' },
    { id: 'diagonal', label: 'E · Diagonal' },
  ],
  rewind: {
    kicker: 'Rewind',
    title: 'How it felt in 2026',
    copy: 'Our community edition at Technopark Zürich, in three minutes. Watch it before you decide to join us in 2028.',
    ctaLabel: 'Watch the 2026 film',
    duration: '3:05',
  },
  media: {
    loopSrc: '/concept/2028/loop.mp4',
    loopPoster: '/concept/2028/loop-poster.jpg',
    filmSrc: '/concept/2028/film.mp4',
    filmPoster: '/concept/2028/film-poster.jpg',
    filmTitle: 'ZurichJS Conf 2026 film',
  },
} as const;
