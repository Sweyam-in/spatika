import * as React from "react";
import { cn } from "../lib/cn";
import { formatNumber, type FormatNumberOptions } from "../lib/format";

export type AnimatedNumberProps = Omit<React.ComponentProps<"span">, "children"> &
  FormatNumberOptions & {
    /** The number to show. When it changes, the display eases from the previous value. */
    value: number;
    /** Tween length in ms. */
    duration?: number;
    /** Count up from zero on first render (otherwise the first value shows immediately). */
    fromZero?: boolean;
  };

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/**
 * A number that counts to its value — for metrics and totals that change.
 * Screen readers get the final formatted value only (the tween is `aria-hidden`);
 * reduced motion skips the tween.
 */
export function AnimatedNumber({
  value,
  duration = 900,
  fromZero = true,
  format,
  currency,
  locale,
  precision,
  signed,
  className,
  ...rest
}: AnimatedNumberProps) {
  const options = { format, currency, locale, precision, signed };
  const [shown, setShown] = React.useState(fromZero ? 0 : value);
  const current = React.useRef(shown);
  current.current = shown;

  React.useEffect(() => {
    if (prefersReducedMotion() || duration <= 0 || current.current === value) {
      setShown(value);
      return;
    }
    const from = current.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(from + (value - from) * easeOutExpo(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return (
    <span data-slot="animated-number" className={cn("spk-numeric", className)} {...rest}>
      <span aria-hidden>{formatNumber(shown, options)}</span>
      <span className="sr-only">{formatNumber(value, options)}</span>
    </span>
  );
}
