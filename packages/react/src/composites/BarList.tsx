import * as React from "react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { formatNumber, type FormatNumberOptions } from "../lib/format";

export type BarListItem = {
  /** Row name. Also the React key unless `key` is given. */
  label: string;
  value: number;
  /** Stable key when labels can repeat. */
  key?: string;
  /** 16px icon before the label (a favicon, flag or lucide icon). */
  icon?: ReactNode;
  /** Makes the row a link. */
  href?: string;
  /** Bar colour for this row. Defaults to the list's `color`. */
  color?: string;
};

export type BarListProps = Omit<React.ComponentProps<"ul">, "children"> & {
  items: BarListItem[];
  /** Bar tint. Any CSS colour; the bar is drawn at 14% so text stays legible. Default `var(--chart-1)`. */
  color?: string;
  /** Row order. Default `descending` — the biggest share first. */
  sortOrder?: "descending" | "ascending" | "none";
  /** Value format. Ignored when `valueFormatter` is given. */
  format?: FormatNumberOptions["format"];
  currency?: string;
  precision?: number;
  locale?: string;
  /** Custom value text, e.g. `(v) => \`${v} visits\``. */
  valueFormatter?: (value: number, item: BarListItem) => ReactNode;
  /** Value that fills a bar completely. Defaults to the largest value. */
  max?: number;
  /** Makes each row a button. */
  onItemClick?: (item: BarListItem) => void;
  /** Bars grow in on mount. Default true; reduced motion skips it. */
  animated?: boolean;
};

/**
 * Ranked rows with a soft bar behind each label — top pages, referrers, countries, devices.
 * The bar is a 14% tint of the series colour, so the label and value always read at full contrast.
 */
export function BarList({
  items,
  color = "var(--chart-1)",
  sortOrder = "descending",
  format,
  currency,
  precision,
  locale,
  valueFormatter,
  max: maxProp,
  onItemClick,
  animated = true,
  className,
  style,
  ...props
}: BarListProps) {
  const rows = React.useMemo(() => {
    if (sortOrder === "none") return items;
    const sorted = [...items].sort((a, b) => a.value - b.value);
    return sortOrder === "descending" ? sorted.reverse() : sorted;
  }, [items, sortOrder]);
  const max = maxProp ?? Math.max(0, ...items.map((item) => item.value));

  return (
    <ul
      data-slot="bar-list"
      data-animated={animated || undefined}
      className={cn("spk-bar-list", className)}
      style={{ "--spk-bar-list-color": color, ...style } as React.CSSProperties}
      {...props}
    >
      {rows.map((item, index) => {
        const share = max > 0 ? Math.min(1, Math.max(0, item.value / max)) : 0;
        const value = valueFormatter
          ? valueFormatter(item.value, item)
          : formatNumber(item.value, { format, currency, precision, locale });
        const content = (
          <>
            <span
              aria-hidden
              className="spk-bar-list-bar"
              style={
                {
                  "--spk-bar-rest": `${(1 - share) * 100}%`,
                  "--spk-bar-i": index,
                  ...(item.color ? { "--spk-bar-list-color": item.color } : null),
                } as React.CSSProperties
              }
            />
            <span className="spk-bar-list-label">
              {item.icon ? <span className="spk-bar-list-icon">{item.icon}</span> : null}
              <span className="spk-bar-list-text">{item.label}</span>
            </span>
            <span className="spk-bar-list-value spk-numeric">{value}</span>
          </>
        );
        const key = item.key ?? item.label;
        return (
          <li key={key} data-slot="bar-list-item" className="spk-bar-list-item">
            {item.href ? (
              <a className="spk-bar-list-row" href={item.href} data-interactive="true">
                {content}
              </a>
            ) : onItemClick ? (
              <button type="button" className="spk-bar-list-row" data-interactive="true" onClick={() => onItemClick(item)}>
                {content}
              </button>
            ) : (
              <div className="spk-bar-list-row">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
