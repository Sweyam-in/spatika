import * as React from "react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";

export type MeterSegment = {
  label: string;
  value: number;
  /** Any CSS colour. Defaults to the chart palette in order. */
  color?: string;
};

export type MeterProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What is being measured: "Storage", "Seats", "API calls". */
  label: ReactNode;
  /** Current amount. With `segments`, defaults to their sum. */
  value?: number;
  min?: number;
  max?: number;
  /**
   * Text on the right, e.g. "7.2 of 10 GB". Defaults to a rounded percentage.
   * Also read to screen readers as `aria-valuetext` when it is a string.
   */
  valueLabel?: ReactNode | ((value: number, max: number) => ReactNode);
  /**
   * Fill colour. `auto` (default) turns warning at 75% and danger at 90% — the usual quota
   * rule; `accent` never changes. Any other string is used as a CSS colour.
   */
  tone?: "auto" | "accent" | "success" | "warning" | "danger" | (string & {});
  /** Break the fill into parts with a legend underneath (storage by file type). */
  segments?: MeterSegment[];
  /** Track thickness: `sm` 4px, `md` 6px (default), `lg` 8px. */
  size?: "sm" | "md" | "lg";
  /** Helper text under the bar. */
  description?: ReactNode;
};

const TONES: Record<string, string> = {
  accent: "var(--spk-accent)",
  success: "var(--spk-success)",
  warning: "var(--spk-warning)",
  danger: "var(--spk-danger)",
};

function resolveTone(tone: MeterProps["tone"], ratio: number) {
  if (!tone || tone === "auto") {
    if (ratio >= 0.9) return TONES.danger;
    if (ratio >= 0.75) return TONES.warning;
    return TONES.accent;
  }
  return TONES[tone] ?? tone;
}

/**
 * How much of a quota is used: a label, a value on the right and a thin rounded track.
 * The fill slides in with transform only, and turns warning then danger as it nears the limit.
 */
export function Meter({
  label,
  value: valueProp,
  min = 0,
  max = 100,
  valueLabel,
  tone = "auto",
  segments,
  size = "md",
  description,
  className,
  ...props
}: MeterProps) {
  const labelId = React.useId();
  const descriptionId = React.useId();
  const value = valueProp ?? (segments ? segments.reduce((sum, s) => sum + s.value, 0) : min);
  const span = max - min || 1;
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const ratio = clamp((value - min) / span);
  const text =
    typeof valueLabel === "function"
      ? valueLabel(value, max)
      : (valueLabel ?? `${Math.round(ratio * 100)}%`);

  let offset = 0;
  const parts = segments?.map((segment, index) => {
    const share = clamp(segment.value / span);
    const part = { ...segment, start: offset, share, color: segment.color ?? `var(--chart-${(index % 8) + 1})` };
    offset += share;
    return part;
  });

  return (
    <div
      role="meter"
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={typeof text === "string" ? text : undefined}
      data-slot="meter"
      data-size={size}
      className={cn("spk-meter", className)}
      {...props}
    >
      <div className="spk-meter-head">
        <span id={labelId} className="spk-meter-label">
          {label}
        </span>
        <span className="spk-meter-value spk-numeric">{text}</span>
      </div>
      <div className="spk-meter-track" aria-hidden>
        {parts ? (
          <span className="spk-meter-parts">
            {parts.map((part) => (
              <span
                key={part.label}
                className="spk-meter-part"
                style={{ left: `${part.start * 100}%`, width: `${part.share * 100}%`, background: part.color }}
              />
            ))}
          </span>
        ) : (
          <span
            className="spk-meter-fill"
            style={{ transform: `translateX(${(ratio - 1) * 100}%)`, background: resolveTone(tone, ratio) }}
          />
        )}
      </div>
      {parts ? (
        <ul className="spk-meter-legend">
          {parts.map((part) => (
            <li key={part.label}>
              <span className="spk-meter-swatch" style={{ background: part.color }} aria-hidden />
              {part.label}
            </li>
          ))}
        </ul>
      ) : null}
      {description ? (
        <p id={descriptionId} className="spk-meter-description">
          {description}
        </p>
      ) : null}
    </div>
  );
}
