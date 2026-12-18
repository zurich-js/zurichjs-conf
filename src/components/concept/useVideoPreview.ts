import { useEffect, useRef, useState } from 'react';
import type { FocusEvent, PointerEvent, RefObject } from 'react';
import { useMotion } from '@/contexts/MotionContext';

export interface VideoPreview<T extends HTMLElement> {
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

/**
 * Muted preview that plays while the viewer engages with an element:
 * mouse hover, keyboard focus, or (on touch screens) while it is in view.
 * Under reduced motion the element still "goes live" visually but never plays.
 */
export function useVideoPreview<T extends HTMLElement>(): VideoPreview<T> {
  const { shouldAnimate } = useMotion();
  const [live, setLive] = useState(false);
  const rootRef = useRef<T>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (live && shouldAnimate) video.play().catch(() => undefined);
    else video.pause();
  }, [live, shouldAnimate]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => setLive(entry.intersectionRatio >= 0.6),
      { threshold: [0, 0.6, 1] },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return {
    live,
    rootRef,
    videoRef,
    handlers: {
      onPointerEnter: (e) => e.pointerType === 'mouse' && setLive(true),
      onPointerLeave: (e) => e.pointerType === 'mouse' && setLive(false),
      onFocus: (e) => e.currentTarget.matches(':focus-visible') && setLive(true),
      onBlur: () => setLive(false),
    },
  };
}
