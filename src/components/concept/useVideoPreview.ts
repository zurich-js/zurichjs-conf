import { useEffect, useRef, useState } from 'react';
import type { FocusEvent, PointerEvent, RefObject } from 'react';
import { useMotion } from '@/contexts/MotionContext';

export interface VideoPreview<T extends HTMLElement> {
  /** The viewer is engaging: mouse hover, keyboard focus, or a touch screen with it in view. */
  live: boolean;
  rootRef: RefObject<T | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
  handlers: {
    onPointerEnter: (e: PointerEvent<T>) => void;
    onPointerLeave: (e: PointerEvent<T>) => void;
    onFocus: (e: FocusEvent<T>) => void;
    onBlur: () => void;
  };
}

interface Options {
  /** Also play whenever the element is on screen, on every device. */
  autoplay?: boolean;
}

/**
 * Muted preview video tied to an element. It plays while the viewer engages
 * with the element (or, with `autoplay`, while it is on screen). Under reduced
 * motion `live` still flips so visuals respond, but the video never plays.
 */
export function useVideoPreview<T extends HTMLElement>({ autoplay = false }: Options = {}): VideoPreview<T> {
  const { shouldAnimate } = useMotion();
  const [live, setLive] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<T>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playing = live || (autoplay && inView);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing && shouldAnimate) video.play().catch(() => undefined);
    else video.pause();
  }, [playing, shouldAnimate]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover && !autoplay) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.intersectionRatio >= (autoplay ? 0.15 : 0.6);
        setInView(visible);
        if (!canHover) setLive(visible);
      },
      { threshold: [0, 0.15, 0.6, 1] },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [autoplay]);

  return {
    live,
    rootRef,
    videoRef,
    handlers: {
      onPointerEnter: (e) => e.pointerType === 'mouse' && setLive(true),
      onPointerLeave: (e) => e.pointerType === 'mouse' && setLive(false),
      onFocus: (e) => e.target.matches(':focus-visible') && setLive(true),
      onBlur: () => setLive(false),
    },
  };
}
