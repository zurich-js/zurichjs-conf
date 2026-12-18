import Image from 'next/image';
import { Play } from 'lucide-react';
import { concept2028Data } from '@/data/concept-2028';

export interface RewindSectionProps {
  rewind: typeof concept2028Data.rewind;
  posterSrc: string;
  onPlayFilm: () => void;
}

/** A look back at the previous edition, kept secondary to the 2028 hero. */
export function RewindSection({ rewind, posterSrc, onPlayFilm }: RewindSectionProps): React.JSX.Element {
  return (
    <section
      id="rewind"
      className="grid items-center gap-8 bg-surface-section px-4 py-16 text-brand-gray-lightest md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-14 md:px-10 md:py-24"
    >
      <button
        type="button"
        onClick={onPlayFilm}
        className="group relative block overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-yellow-main"
      >
        <Image
          src={posterSrc}
          alt=""
          width={1280}
          height={584}
          className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute inset-0 grid place-items-center bg-brand-black/30 transition-colors group-hover:bg-brand-black/10">
          <span className="grid size-20 place-items-center rounded-full bg-brand-yellow-main text-brand-black">
            <Play className="size-7 fill-current" aria-hidden="true" />
          </span>
        </span>
        <span className="sr-only">{rewind.ctaLabel}</span>
      </button>
      <div className="flex flex-col gap-4">
        <p className="text-sm font-bold uppercase tracking-widest text-brand-gray-medium">{rewind.kicker}</p>
        <h2 className="text-4xl font-extrabold leading-none tracking-tight md:text-5xl">{rewind.title}</h2>
        <p className="max-w-prose text-base text-brand-gray-light">{rewind.copy}</p>
        <button
          type="button"
          onClick={onPlayFilm}
          className="mt-2 inline-flex items-center gap-2 self-start rounded-full bg-brand-yellow-main px-5 py-3 font-extrabold text-brand-black"
        >
          <Play className="size-4 fill-current" aria-hidden="true" />
          {rewind.ctaLabel} · {rewind.duration}
        </button>
      </div>
    </section>
  );
}
