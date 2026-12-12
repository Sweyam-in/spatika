import * as React from "react";
import { cn } from "../lib/cn";
import { formatNumber } from "../lib/format";

export type ContributionDay = {
  /** A `Date` or an ISO day (`2026-03-14`). */
  date: Date | string;
  count: number;
};

export type ContributionGraphProps = Omit<React.ComponentProps<"figure">, "children"> & {
  data: ContributionDay[];
  /** Last day shown. Defaults to the latest day in `data` (or today). */
  endDate?: Date | string;
  /** Number of week columns. Default 53 — a full year. */
  weeks?: number;
  /** Cell colour at full intensity. Default `var(--chart-3)`. */
  color?: string;
  /**
   * The lowest count for shades 1–4 (shade 0 is an empty day). Defaults to 1 and the 25/50/75%
   * points of the busiest day, so the busiest day is always the darkest.
   */
  thresholds?: [number, number, number, number];
  /** First day of each column: 0 Sunday (default) or 1 Monday. */
  weekStart?: 0 | 1;
  /** What one unit is called, singular and plural. Default contribution / contributions. */
  unit?: [string, string];
  /** Show the Less → More legend. Default true. */
  showLegend?: boolean;
  locale?: string;
  /** Cells pop in column by column on mount. Default true; reduced motion skips it. */
  animated?: boolean;
};

const DAY = 86_400_000;

function toDay(value: Date | string): Date {
  if (value instanceof Date) return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1);
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/**
 * A year of activity as a grid of days — commits, sessions, workouts. Five shades of one colour,
 * month labels on top, a legend underneath, and a readable summary for screen readers.
 */
export function ContributionGraph({
  data,
  endDate,
  weeks = 53,
  color = "var(--chart-3)",
  thresholds,
  weekStart = 0,
  unit = ["contribution", "contributions"],
  showLegend = true,
  locale,
  animated = true,
  className,
  style,
  ...props
}: ContributionGraphProps) {
  const [hover, setHover] = React.useState<{ col: number; row: number; label: string } | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = React.useState(false);

  // On narrow screens the year scrolls sideways; only then does the strip take keyboard focus.
  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const check = () => setOverflows(el.scrollWidth > el.clientWidth + 1);
    check();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [weeks]);

  const { columns, months, total, steps, weekdayNames } = React.useMemo(() => {
    const counts = new Map<string, number>();
    let latest = 0;
    for (const entry of data) {
      const day = toDay(entry.date);
      counts.set(dayKey(day), (counts.get(dayKey(day)) ?? 0) + entry.count);
      latest = Math.max(latest, day.getTime());
    }
    const end = endDate ? toDay(endDate) : latest ? new Date(latest) : toDay(new Date());
    // Last column ends on the day before the next week starts.
    const endOffset = (6 - ((end.getDay() - weekStart + 7) % 7)) * DAY;
    const lastCell = new Date(end.getTime() + endOffset);
    const first = new Date(lastCell.getTime() - (weeks * 7 - 1) * DAY);
    const peak = Math.max(0, ...counts.values());
    const resolvedSteps =
      thresholds ?? ([1, ...[0.25, 0.5, 0.75].map((q) => Math.max(1, Math.ceil(peak * q)))] as [number, number, number, number]);

    const dateFmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" });
    const monthFmt = new Intl.DateTimeFormat(locale, { month: "short" });
    const cols: Array<Array<{ date: Date; count: number; level: number; label: string; future: boolean }>> = [];
    const monthLabels: Array<{ col: number; label: string }> = [];
    let sum = 0;
    for (let w = 0; w < weeks; w += 1) {
      const col = [];
      for (let d = 0; d < 7; d += 1) {
        const date = new Date(first.getFullYear(), first.getMonth(), first.getDate() + w * 7 + d);
        const future = date.getTime() > end.getTime();
        const count = future ? 0 : (counts.get(dayKey(date)) ?? 0);
        sum += count;
        const level = count <= 0 ? 0 : Math.max(1, resolvedSteps.filter((t) => count >= t).length);
        const what = count === 1 ? unit[0] : unit[1];
        col.push({
          date,
          count,
          level,
          future,
          label: `${count === 0 ? "No" : formatNumber(count, { locale })} ${what} on ${dateFmt.format(date)}`,
        });
        if (date.getDate() === 1 && !future) monthLabels.push({ col: w, label: monthFmt.format(date) });
      }
      cols.push(col);
    }
    const dayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
    const names = Array.from({ length: 7 }, (_, i) => dayFmt.format(new Date(2024, 0, 7 + i + weekStart)));
    return { columns: cols, months: monthLabels, total: sum, steps: resolvedSteps, weekdayNames: names };
  }, [data, endDate, weeks, thresholds, weekStart, unit, locale]);

  const summary = `${formatNumber(total, { locale })} ${total === 1 ? unit[0] : unit[1]} in the last ${
    weeks >= 52 ? "year" : `${weeks} weeks`
  }`;

  return (
    <figure
      data-slot="contribution-graph"
      data-animated={animated || undefined}
      className={cn("spk-contrib", className)}
      style={{ "--spk-contrib-color": color, "--spk-contrib-weeks": weeks, ...style } as React.CSSProperties}
      {...props}
    >
      <div
        ref={scrollRef}
        className="spk-contrib-scroll"
        tabIndex={overflows ? 0 : undefined}
        role={overflows ? "region" : undefined}
        aria-label={overflows ? summary : undefined}
      >
        <div className="spk-contrib-body" role="img" aria-label={summary} onPointerLeave={() => setHover(null)}>
          <div className="spk-contrib-months" aria-hidden>
            {months.map((month) => (
              <span
                key={`${month.col}-${month.label}`}
                data-end={month.col > weeks - 3 || undefined}
                style={{ gridColumn: month.col + 1 }}
              >
                {month.label}
              </span>
            ))}
          </div>
          <div className="spk-contrib-weekdays" aria-hidden>
            {weekdayNames.map((name, i) => (
              <span key={name}>{i % 2 === 1 ? name : ""}</span>
            ))}
          </div>
          <div className="spk-contrib-grid" aria-hidden>
            {columns.map((col, c) =>
              col.map((cell, r) => (
                <span
                  key={`${c}-${r}`}
                  className="spk-contrib-cell"
                  data-level={cell.level}
                  data-future={cell.future || undefined}
                  style={{ gridColumn: c + 1, gridRow: r + 1, "--spk-contrib-c": c } as React.CSSProperties}
                  onPointerEnter={cell.future ? undefined : () => setHover({ col: c, row: r, label: cell.label })}
                />
              )),
            )}
            {hover ? (
              <span
                className="spk-contrib-tip"
                role="presentation"
                style={{ gridColumn: hover.col + 1, gridRow: hover.row + 1 } as React.CSSProperties}
                data-edge={hover.col > weeks - 8 ? "end" : hover.col < 6 ? "start" : undefined}
              >
                {hover.label}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {showLegend ? (
        <figcaption className="spk-contrib-legend">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className="spk-contrib-cell"
              data-level={level}
              aria-hidden
              title={level === 0 ? `No ${unit[1]}` : `${steps[level - 1]}+`}
            />
          ))}
          <span>More</span>
        </figcaption>
      ) : null}
    </figure>
  );
}
