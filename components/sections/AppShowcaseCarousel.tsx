"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export type ShowcaseSlide = {
  src: string;
  alt: string;
  caption: string;
};

type AppShowcaseCarouselProps = {
  slides: ShowcaseSlide[];
  prevLabel: string;
  nextLabel: string;
  /** Pre-rendered "Go to screenshot N" label per slide - a function prop
      can't be passed from the server component to this client island. */
  goToLabels: string[];
};

const AUTOPLAY_INTERVAL_MS = 5000;
const CROSSFADE_DURATION_MS = 700;

/**
 * Small, dependency-free image carousel for the three real innbit app
 * screenshots (dashboard, device detail, device list) - a client island so
 * the prev/next/dot controls can be interactive, while the surrounding
 * section (`AppShowcase.tsx`) stays a server component for its translated
 * heading/subheading.
 *
 * Auto-advances every few seconds with a real opacity crossfade between
 * slides (an earlier version relied on instant class swaps with a short
 * 300ms transition that was easy to miss and never auto-advanced, which
 * read as "no transition between images" on review). Autoplay pauses on
 * hover/focus and is skipped entirely for visitors who prefer reduced
 * motion.
 */
export function AppShowcaseCarousel({
  slides,
  prevLabel,
  nextLabel,
  goToLabels,
}: AppShowcaseCarouselProps) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    prefersReducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotionRef.current || slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const goTo = (next: number) => {
    setIndex(((next % slides.length) + slides.length) % slides.length);
  };

  return (
    <div className="mt-10">
      <div
        className="relative overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-sm"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        <div className="relative aspect-[1676/878] w-full">
          {slides.map((slide, slideIndex) => (
            <Image
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(min-width: 1024px) 960px, 100vw"
              priority={slideIndex === 0}
              style={{ transitionDuration: `${CROSSFADE_DURATION_MS}ms` }}
              className={`object-contain transition-opacity ease-in-out ${
                slideIndex === index ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label={prevLabel}
          className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-primary shadow-md transition-colors hover:bg-brand-surface"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12.5 15 7.5 10l5-5" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label={nextLabel}
          className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-primary shadow-md transition-colors hover:bg-brand-surface"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="m7.5 15 5-5-5-5" />
          </svg>
        </button>
      </div>

      <p className="mt-4 text-center text-sm font-medium text-brand-text">
        {slides[index].caption}
      </p>

      <div className="mt-4 flex justify-center gap-1">
        {slides.map((slide, slideIndex) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => goTo(slideIndex)}
            aria-label={goToLabels[slideIndex]}
            aria-current={slideIndex === index}
            className="flex h-6 w-6 items-center justify-center"
          >
            <span
              className={`block h-2.5 w-2.5 rounded-full transition-colors ${
                slideIndex === index ? "bg-brand-primary" : "bg-brand-border"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
