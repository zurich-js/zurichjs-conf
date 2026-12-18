import { useState } from 'react';
import { SEO } from '@/components/SEO';
import { ShapedSection, SiteFooter } from '@/components/organisms';
import { Concept2028Hero, FilmDialog, RewindSection } from '@/components/concept';
import { concept2028Data } from '@/data/concept-2028';

export default function Concept2028Page(): React.JSX.Element {
  const [filmOpen, setFilmOpen] = useState(false);
  const { seo, media, rewind } = concept2028Data;
  const playFilm = (): void => setFilmOpen(true);

  return (
    <>
      <SEO title={seo.title} description={seo.description} canonical="/concept/2028" noindex />
      <main className="bg-surface-page">
        <Concept2028Hero data={concept2028Data} onPlayFilm={playFilm} />
        <RewindSection rewind={rewind} posterSrc={media.filmPoster} onPlayFilm={playFilm} />
        <div id="notify">
          <ShapedSection shape="straight" variant="dark" compactTop>
            <SiteFooter showContactLinks />
          </ShapedSection>
        </div>
      </main>
      <FilmDialog
        open={filmOpen}
        src={media.filmSrc}
        posterSrc={media.filmPoster}
        title={media.filmTitle}
        onClose={() => setFilmOpen(false)}
      />
    </>
  );
}
