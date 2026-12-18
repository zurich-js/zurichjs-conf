import { AmbientHero } from './AmbientHero';
import { DiagonalHero } from './DiagonalHero';
import { FlagWindowHero } from './FlagWindowHero';
import { HeroHeader, MobileFilmDock, type ConceptData, type ConceptVariant, type VariantHeroProps } from './hero-parts';
import { LogoWindowHero } from './LogoWindowHero';
import { ZoomHero } from './ZoomHero';

export interface Concept2028HeroProps {
  data: ConceptData;
  variant: ConceptVariant;
  onVariantChange: (variant: ConceptVariant) => void;
  onPlayFilm: () => void;
}

const VARIANT_HEROES: Record<ConceptVariant, (props: VariantHeroProps) => React.JSX.Element> = {
  logo: LogoWindowHero,
  flag: FlagWindowHero,
  ambient: AmbientHero,
  zoom: ZoomHero,
  diagonal: DiagonalHero,
};

export function Concept2028Hero({
  data,
  variant,
  onVariantChange,
  onPlayFilm,
}: Concept2028HeroProps): React.JSX.Element {
  const Hero = VARIANT_HEROES[variant];
  return (
    <>
      <Hero
        key={variant}
        data={data}
        header={<HeroHeader data={data} variant={variant} onVariantChange={onVariantChange} />}
        onPlayFilm={onPlayFilm}
      />
      <MobileFilmDock rewind={data.rewind} onPlayFilm={onPlayFilm} />
    </>
  );
}
