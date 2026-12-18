import { useEffect, useRef, useState } from 'react';
import type { FocusEvent, PointerEvent, RefObject } from 'react';
import { useMotion } from '@/contexts/MotionContext';

export interface VideoPreview<T extends HTMLElement> {
  /** The viewer is engaging: mouse hover, keyboard focus, or a touch screen with it in view. */
  live: boolean;
  rootRef: RefObject<T | null>;
  videoRef: RefObject<HTMLVideoElement | null>;
  handlers: {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
    onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
    onFocus: (e: FocusEvent<HTMLElement>) => void;
    onBlur: () => void;
  };
}

interface Options {
  /** Also play whenever the element is on screen, on every device. */
  autoplay?: boolean;
  /**
   * On touch screens, being in view makes the preview `live` (the hover look).
   * Set false to play in view but keep the resting look.
   */
  liveOnView?: boolean;
  /** Stop playback regardless of engagement: the film dialog is open, or the viewer paused motion. */
  suspended?: boolean;
  /** Keep playing this long after engagement ends, so the video does not freeze mid-transition. */
  pauseDelay?: number;
}

/**
 * Muted preview video tied to an element. It plays while the viewer engages
 * with the element (or, with `autoplay`, while it is on screen). Under reduced
 * motion `live` still flips so visuals respond, but the video never plays.
 */
export function useVideoPreview<T extends HTMLElement>({
  autoplay = false,
  liveOnView = true,
  suspended = false,
  pauseDelay = 700,
}: Options = {}): VideoPreview<T> {
  const { shouldAnimate } = useMotion();
  const [live, setLive] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<T>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playsInView = autoplay || !liveOnView;
  const playing = !suspended && shouldAnimate && (live || (playsInView && inView));

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.play().catch(() => undefined);
      return;
    }
    const timer = window.setTimeout(() => video.pause(), suspended ? 0 : pauseDelay);
    return () => window.clearTimeout(timer);
  }, [playing, suspended, pauseDelay]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover && !autoplay) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.intersectionRatio >= (autoplay ? 0.15 : 0.6);
        setInView(visible);
        if (!canHover && liveOnView) setLive(visible);
      },
      { threshold: [0, 0.15, 0.6, 1] },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, [autoplay, liveOnView]);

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
