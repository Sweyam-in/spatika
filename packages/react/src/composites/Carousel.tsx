import * as React from "react";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";

export type CarouselProps = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  /** Accessible name for the carousel, e.g. "Featured work". */
  label: string;
  /** One child per slide. */
  children: ReactNode;
  /** Optional heading shown left of the arrows. */
  title?: ReactNode;
  /** Slides visible at once. A number, or per breakpoint: `{ xs: 1, md: 2, lg: 3 }`. Default 1. */
  slidesPerView?: number | Partial<Record<"xs" | "sm" | "md" | "lg", number>>;
  /** Space between slides in px. Default 16. */
  gap?: number;
  /** Show the dot indicator under the track. Default true. */
  showDots?: boolean;
  /** Called with the first visible slide's index. */
  onIndexChange?: (index: number) => void;
};

const BREAKPOINT_VARS = { xs: "--spk-carousel-per-xs", sm: "--spk-carousel-per-sm", md: "--spk-carousel-per-md", lg: "--spk-carousel-per-lg" } as const;

function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/**
 * A row of slides that scrolls and snaps natively — swipe, trackpad and arrow keys all work —
 * with previous / next buttons and a dot indicator. Slides are announced as "2 of 7".
 */
export function Carousel({
  label,
  title,
  children,
  slidesPerView = 1,
  gap = 16,
  showDots = true,
  onIndexChange,
  className,
  style,
  ...props
}: CarouselProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const slides = React.Children.toArray(children);
  const count = slides.length;
  const [index, setIndex] = React.useState(0);
  const [atEnd, setAtEnd] = React.useState(count <= 1);

  const perVars: Record<string, number> =
    typeof slidesPerView === "number"
      ? { [BREAKPOINT_VARS.xs]: slidesPerView }
      : Object.fromEntries(
          Object.entries(slidesPerView).map(([bp, n]) => [BREAKPOINT_VARS[bp as keyof typeof BREAKPOINT_VARS], n]),
        );

  const measure = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.children[0] as HTMLElement | undefined;
    const step = first ? first.getBoundingClientRect().width + gap : track.clientWidth;
    const next = step > 0 ? Math.round(track.scrollLeft / step) : 0;
    const clamped = Math.min(Math.max(next, 0), Math.max(count - 1, 0));
    setIndex((prev) => {
      if (prev !== clamped) onIndexChange?.(clamped);
      return clamped;
    });
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
  }, [count, gap, onIndexChange]);

  React.useEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined" || !trackRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [measure]);

  const goTo = (target: number) => {
    const track = trackRef.current;
    const slide = track?.children[Math.min(Math.max(target, 0), count - 1)] as HTMLElement | undefined;
    if (!track || !slide) return;
    const left = slide.offsetLeft - track.offsetLeft;
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
    if (typeof track.scrollTo === "function") track.scrollTo({ left, behavior });
    else track.scrollLeft = left;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
    }
  };

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      data-slot="carousel"
      className={cn("spk-carousel", className)}
      style={{ "--spk-carousel-gap": `${gap}px`, ...perVars, ...style } as React.CSSProperties}
      {...props}
    >
      <div className="spk-carousel-head">
        {title ? <div className="spk-carousel-title">{title}</div> : null}
        <div className="spk-carousel-nav">
          <button
            type="button"
            className="spk-btn spk-btn--secondary spk-btn--icon-sm"
            aria-label="Previous slide"
            disabled={index <= 0}
            onClick={() => goTo(index - 1)}
          >
            <ChevronLeft aria-hidden />
          </button>
          <button
            type="button"
            className="spk-btn spk-btn--secondary spk-btn--icon-sm"
            aria-label="Next slide"
            disabled={atEnd}
            onClick={() => goTo(index + 1)}
          >
            <ChevronRight aria-hidden />
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        className="spk-carousel-track"
        tabIndex={0}
        aria-live="polite"
        onScroll={measure}
        onKeyDown={onKeyDown}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            className="spk-carousel-slide"
            data-active={i === index || undefined}
          >
            {slide}
          </div>
        ))}
      </div>
      {showDots && count > 1 ? (
        <div className="spk-carousel-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className="spk-carousel-dot"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
