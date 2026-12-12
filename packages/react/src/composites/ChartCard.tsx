import * as React from "react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { formatNumber, type FormatNumberOptions } from "../lib/format";
import { AnimatedNumber } from "./AnimatedNumber";
import { Delta, type DeltaProps } from "./Metric";

export type ChartCardStat = {
  /** Series name, as in the chart. */
  label: ReactNode;
  /** Total or latest value for the series. Numbers use the card's `format`. */
  value: ReactNode | number;
  /** Swatch colour — pass the series colour, e.g. `var(--chart-2)`. */
  color?: string;
};

export type ChartCardProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** What the headline measures ("Visitors", "Earned so far"). Names the card for assistive tech. */
  label: ReactNode;
  /** Headline figure. Numbers count up and ease between changes; nodes render as is. */
  value?: ReactNode | number;
  format?: FormatNumberOptions["format"];
  currency?: string;
  precision?: number;
  locale?: string;
  /** Change vs. the comparison period, shown as a pastel chip beside the headline. */
  delta?: number | ReactNode;
  deltaFormat?: FormatNumberOptions["format"];
  deltaIntent?: DeltaProps["intent"];
  /** Quiet text after the headline ("total steps", "vs last month"). */
  caption?: ReactNode;
  /** Controls at the top right — a period `SegmentedControl`, a range `Select`, a menu. */
  actions?: ReactNode;
  /** Per-series totals as white tiles under the chart. They double as the legend. */
  stats?: ChartCardStat[];
  /**
   * `well` (default): Board's borderless #f7f7f7 field with white tiles inside.
   * `default`: a white card with a hairline, for placing on a tinted page.
   */
  surface?: "well" | "default";
  /** Count the headline up on mount. Default true; reduced motion always skips it. */
  animated?: boolean;
  /** The chart. Hide its own legend when you pass `stats`. */
  children?: ReactNode;
};

/**
 * A chart with its headline: label, a count-up figure with a delta chip, period controls,
 * the plot, and a row of per-series totals.
 */
export function ChartCard({
  label,
  value,
  format,
  currency,
  precision,
  locale,
  delta,
  deltaFormat = "percent",
  deltaIntent,
  caption,
  actions,
  stats,
  surface = "well",
  animated = true,
  className,
  children,
  ...props
}: ChartCardProps) {
  const labelId = React.useId();
  const numberOptions = { format, currency, precision, locale };
  const headline =
    typeof value === "number" ? (
      animated ? (
        <AnimatedNumber value={value} {...numberOptions} />
      ) : (
        <span className="spk-numeric">{formatNumber(value, numberOptions)}</span>
      )
    ) : (
      value
    );

  return (
    <section
      data-slot="chart-card"
      data-surface={surface}
      aria-labelledby={labelId}
      className={cn("spk-chart-card", className)}
      {...props}
    >
      <header className="spk-chart-card-header">
        <div className="spk-chart-card-heading">
          <p id={labelId} className="spk-chart-card-label">
            {label}
          </p>
          {headline != null || delta != null || caption ? (
            <div className="spk-chart-card-figure">
              {headline != null ? <span className="spk-chart-card-value">{headline}</span> : null}
              {typeof delta === "number" ? (
                <Delta value={delta} format={deltaFormat} intent={deltaIntent} locale={locale} />
              ) : (
                delta
              )}
              {caption ? <span className="spk-chart-card-caption">{caption}</span> : null}
            </div>
          ) : null}
        </div>
        {actions ? <div className="spk-chart-card-actions">{actions}</div> : null}
      </header>
      {children ? <div className="spk-chart-card-body">{children}</div> : null}
      {stats?.length ? (
        <dl className="spk-chart-card-stats" style={{ ["--spk-chart-card-cols" as string]: stats.length }}>
          {stats.map((stat, index) => (
            <div key={index} className="spk-chart-card-stat">
              <dt>
                {stat.color ? (
                  <span className="spk-chart-card-swatch" style={{ background: stat.color }} aria-hidden />
                ) : null}
                {stat.label}
              </dt>
              <dd className="spk-numeric">
                {typeof stat.value === "number" ? formatNumber(stat.value, numberOptions) : stat.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}
