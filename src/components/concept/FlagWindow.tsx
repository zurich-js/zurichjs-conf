import { useVideoPreview } from './useVideoPreview';

export interface FlagWindowProps {
  loopSrc: string;
  posterSrc: string;
  label: string;
  className?: string;
  onActivate: () => void;
}

const ease = 'duration-700 ease-[cubic-bezier(.22,1,.36,1)]';

/**
 * The Zürich canton flag from the logo, as a window onto the film. At rest the
 * blue half is a blue duotone of the footage; on engagement the white half
 * folds into its corner and the film fills the square in full colour.
 */
export function FlagWindow({
  loopSrc,
  posterSrc,
  label,
  className = '',
  onActivate,
}: FlagWindowProps): React.JSX.Element {
  const { live, rootRef, videoRef, handlers } = useVideoPreview<HTMLButtonElement>();

  return (
    <button
      ref={rootRef}
      type="button"
      aria-label={label}
      onClick={onActivate}
      {...handlers}
      className={`relative isolate block aspect-square w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-brand-yellow-main ${className}`}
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
        className={`absolute inset-0 h-full w-full object-cover transition-[filter] ${ease} ${
          live ? '' : 'grayscale contrast-125'
        }`}
      >
        <source src={loopSrc} type="video/mp4" />
      </video>
      <span
        aria-hidden="true"
        className={`absolute inset-0 bg-brand-blue mix-blend-multiply transition-opacity ${ease} ${
          live ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }}
      />
      <span
        aria-hidden="true"
        className={`absolute inset-0 bg-brand-white transition-[clip-path] ${ease}`}
        style={{
          clipPath: live
            ? 'polygon(82% 0, 100% 0, 100% 18%)'
            : 'polygon(0 0, 100% 0, 100% 100%)',
        }}
      />
    </button>
  );
}
