import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export interface FilmDialogProps {
  open: boolean;
  src: string;
  posterSrc: string;
  title: string;
  onClose: () => void;
}

/** Native modal dialog that plays a film with sound. Escape and backdrop clicks close it. */
export function FilmDialog({ open, src, posterSrc, title, onClose }: FilmDialogProps): React.JSX.Element {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const video = videoRef.current;
    if (!dialog || !video) return;
    if (open && !dialog.open) {
      dialog.showModal();
      video.currentTime = 0;
      video.play().catch(() => undefined);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClose={() => {
        videoRef.current?.pause();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-full max-w-6xl overflow-hidden bg-brand-black p-0 text-brand-white backdrop:bg-surface-page/90 backdrop:backdrop-blur-sm md:w-[92vw] md:rounded-xl"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-brand-black/60 focus-visible:outline-2 focus-visible:outline-brand-yellow-main"
      >
        <X className="size-5" aria-hidden="true" />
        <span className="sr-only">Close film</span>
      </button>
      <video
        ref={videoRef}
        controls
        playsInline
        preload="none"
        poster={open ? posterSrc : undefined}
        className="block aspect-[1280/584] w-full bg-brand-black"
      >
        <source src={src} type="video/mp4" />
      </video>
    </dialog>
  );
}
