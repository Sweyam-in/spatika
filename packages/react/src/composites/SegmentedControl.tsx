import * as React from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";

export type SegmentedControlOption<T extends string = string> = {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SegmentedControlProps<T extends string = string> = {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "md";
  /** Stretch to fill the container. */
  block?: boolean;
  "aria-label"?: string;
};

/** Single-select segmented toggle (period, view mode). Arrow keys move selection. */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  className,
  size = "md",
  block = false,
  "aria-label": ariaLabel,
}: SegmentedControlProps<T>) {
  const enabled = options.filter((opt) => !opt.disabled);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = React.useState<{ t: number; r: number; b: number; l: number } | null>(null);
  const [settled, setSettled] = React.useState(false);

  // A thumb that glides to the selected option (Board). It is clipped, not resized, so the
  // move animates without layout; until it is measured the selected item paints itself.
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const active = root.querySelector<HTMLElement>('[aria-checked="true"]');
      if (!active || root.clientWidth === 0) return setThumb(null);
      setThumb({
        t: active.offsetTop,
        l: active.offsetLeft,
        r: root.clientWidth - active.offsetLeft - active.offsetWidth,
        b: root.clientHeight - active.offsetTop - active.offsetHeight,
      });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [value, options.length, size]);

  React.useEffect(() => {
    if (!thumb || settled) return;
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, [thumb, settled]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key) || enabled.length === 0) return;
    event.preventDefault();
    const index = enabled.findIndex((opt) => opt.value === value);
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = enabled.length - 1;
    else next = (index + (event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length;
    const target = enabled[next];
    if (!target) return;
    onChange(target.value);
    const button = event.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(target.value)}"]`);
    button?.focus();
  };

  return (
    <div
      ref={rootRef}
      data-slot="segmented-control"
      data-thumb={thumb ? (settled ? "settled" : "placed") : undefined}
      style={
        thumb
          ? ({
              "--spk-seg-t": `${thumb.t}px`,
              "--spk-seg-r": `${thumb.r}px`,
              "--spk-seg-b": `${thumb.b}px`,
              "--spk-seg-l": `${thumb.l}px`,
            } as React.CSSProperties)
          : undefined
      }
      role="radiogroup"
      aria-label={ariaLabel}
      data-size={size}
      data-block={block ? "true" : undefined}
      className={cn("spk-segmented", className)}
      onKeyDown={onKeyDown}
    >
      {thumb ? (
        <span className="spk-segmented-thumb-shadow" aria-hidden>
          <span className="spk-segmented-thumb" />
        </span>
      ) : null}
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-value={opt.value}
            tabIndex={active ? 0 : -1}
            disabled={opt.disabled}
            onClick={() => onChange(opt.value)}
            className="spk-segmented-item [&_svg]:size-3.5"
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
