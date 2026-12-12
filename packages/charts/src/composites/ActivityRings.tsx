import * as React from "react";
import { chartColor } from "../lib/charts";
import { cn } from "../lib/cn";

export type ActivityRing = {
  id?: string | number;
  label: string;
  value: number;
  /** Value that closes the ring. Defaults to 100. */
  max?: number;
  /** CSS colour; defaults to the next `--chart-n`. */
  color?: string;
};

export type ActivityRingsProps = Omit<React.ComponentProps<"div">, "children"> & {
  rings: ActivityRing[];
  /** Outer diameter in px. */
  size?: number;
  /** Ring thickness in px. */
  thickness?: number;
  /** Gap between rings in px. */
  gap?: number;
  /** Shown in the middle (a total, an icon). */
  children?: React.ReactNode;
  /** Hide the label / value legend below the rings. */
  hideLegend?: boolean;
  /** Sweep the rings in on mount. Collapses to a still image under reduced motion. */
  animated?: boolean;
  /** Format a ring's value in the legend. */
  formatValue?: (ring: ActivityRing, percent: number) => string;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Concentric progress rings (Apple-activity style) for a few related goals.
 * Colour comes from the chart palette; each ring is also named and valued in the legend,
 * so meaning never rests on colour alone.
 */
export function ActivityRings({
  rings,
  size = 176,
  thickness = 14,
  gap = 5,
  children,
  hideLegend,
  animated = true,
  formatValue,
  className,
  ...rest
}: ActivityRingsProps) {
  const [ready, setReady] = React.useState(!animated);
  React.useEffect(() => {
    if (!animated) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [animated]);

  const c = size / 2;
  const items = rings.map((ring, i) => {
    const fraction = clamp01(ring.value / (ring.max ?? 100));
    const r = c - thickness / 2 - i * (thickness + gap);
    return { ring, i, fraction, r, color: ring.color ?? chartColor(i) };
  });
  const summary = items
    .map(({ ring, fraction }) => `${ring.label} ${Math.round(fraction * 100)}%`)
    .join(", ");

  return (
    <div
      data-slot="activity-rings"
      className={cn("spk-rings", className)}
      {...rest}
    >
      <div className="spk-rings-figure" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Activity rings: ${summary}`}
        >
          {items.map(({ ring, i, fraction, r, color }) =>
            r > 0 ? (
              <g key={ring.id ?? i} transform={`rotate(-90 ${c} ${c})`}>
                <circle className="spk-rings-track" cx={c} cy={c} r={r} fill="none" strokeWidth={thickness} style={{ stroke: color }} />
                <circle
                  className="spk-rings-arc"
                  cx={c}
                  cy={c}
                  r={r}
                  fill="none"
                  strokeWidth={thickness}
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${ready ? Math.max(fraction * 100, fraction > 0 ? 0.5 : 0) : 0} 100`}
                  style={{ stroke: color, transitionDelay: `${i * 120}ms` }}
                />
              </g>
            ) : null,
          )}
        </svg>
        {children ? <div className="spk-rings-center spk-numeric">{children}</div> : null}
      </div>
      {hideLegend ? null : (
        <ul className="spk-rings-legend">
          {items.map(({ ring, i, fraction, color }) => (
            <li key={ring.id ?? i}>
              <span className="spk-rings-swatch" style={{ background: color }} aria-hidden />
              <span className="spk-rings-label">{ring.label}</span>
              <span className="spk-rings-value spk-numeric">
                {formatValue ? formatValue(ring, fraction) : `${Math.round(fraction * 100)}%`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
