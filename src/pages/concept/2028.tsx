import { useState } from 'react';
import type { GetServerSideProps } from 'next';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { SEO } from '@/components/SEO';
import { ShapedSection, SiteFooter } from '@/components/organisms';
import { Concept2028Hero, FilmDialog, RewindSection } from '@/components/concept';
import { concept2028Data } from '@/data/concept-2028';

const VARIANT_IDS = concept2028Data.variants.map((v) => v.id);

// Render per request so the server sees ?v= and the chosen variant hydrates without a mismatch.
export const getServerSideProps: GetServerSideProps = async () => ({ props: {} });

export default function Concept2028Page(): React.JSX.Element {
  const [filmOpen, setFilmOpen] = useState(false);
  const [variant, setVariant] = useQueryState(
    'v',
    parseAsStringLiteral(VARIANT_IDS).withOptions({ shallow: true, clearOnDefault: true }).withDefault('logo'),
  );
  const { seo, media, rewind } = concept2028Data;
  const playFilm = (): void => setFilmOpen(true);

  return (
    <>
      <SEO title={seo.title} description={seo.description} canonical="/concept/2028" noindex />
      <main className="bg-surface-page">
        <Concept2028Hero
          data={concept2028Data}
          variant={variant}
          filmOpen={filmOpen}
          onVariantChange={(v) => void setVariant(v)}
          onPlayFilm={playFilm}
        />
        <RewindSection rewind={rewind} posterSrc={media.filmPoster} onPlayFilm={playFilm} />
      </main>
      <div id="notify">
        <ShapedSection shape="straight" variant="dark" compactTop>
          <SiteFooter showContactLinks />
        </ShapedSection>
      </div>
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
