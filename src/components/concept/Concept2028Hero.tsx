import { useRef, useState } from 'react';
import { AmbientHero } from './AmbientHero';
import { DiagonalHero } from './DiagonalHero';
import { FlagWindowHero } from './FlagWindowHero';
import { HeroHeader, MobileFilmDock, type ConceptData, type ConceptVariant, type VariantHeroProps } from './hero-parts';
import { LogoWindowHero } from './LogoWindowHero';
import { ZoomHero } from './ZoomHero';

export interface Concept2028HeroProps {
  data: ConceptData;
  variant: ConceptVariant;
  /** The full film is playing in the dialog; previews pause. */
  filmOpen: boolean;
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
  filmOpen,
  onVariantChange,
  onPlayFilm,
}: Concept2028HeroProps): React.JSX.Element {
  const Hero = VARIANT_HEROES[variant];
  const [videoPaused, setVideoPaused] = useState(false);
  const refocusSwitcher = useRef(false);
  return (
    <>
      <Hero
        key={variant}
        data={data}
        suspended={filmOpen || videoPaused}
        header={
          <HeroHeader
            data={data}
            variant={variant}
            videoPaused={videoPaused}
            refocusSwitcher={refocusSwitcher}
            onVariantChange={(v) => {
              refocusSwitcher.current = true;
              onVariantChange(v);
            }}
            onToggleVideo={() => setVideoPaused((paused) => !paused)}
          />
        }
        onPlayFilm={onPlayFilm}
      />
      <MobileFilmDock rewind={data.rewind} onPlayFilm={onPlayFilm} />
    </>
  );
}
