import * as React from "react";
import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "../lib/cn";
import { isDarkTheme, type ThemeId } from "../lib/themes";
import { useOptionalSpatikaTheme } from "../theme/SpatikaThemeProvider";
import { Switch } from "../primitives/Switch";

export type ThemeToggleProps = Omit<React.ComponentProps<"button">, "onChange" | "children"> & {
  /** `icon` (default): a sun/moon button for headers. `switch`: a labelled row for menus and settings. */
  variant?: "icon" | "switch";
  /** Theme used when dark mode is off. Default `mukta`. */
  lightTheme?: ThemeId;
  /** Theme used when dark mode is on. Default `neelam`. */
  darkTheme?: ThemeId;
  /** Controlled dark state. Leave unset inside `SpatikaThemeProvider`: the toggle reads and sets the theme. */
  dark?: boolean;
  onDarkChange?: (dark: boolean) => void;
  /** Accessible name, and the row text for `variant="switch"`. Default "Dark mode". */
  label?: ReactNode;
  size?: "sm" | "md";
};

/**
 * Switches between a light and a dark theme. Inside `SpatikaThemeProvider` it needs no props;
 * the sun and moon trade places with a quarter turn.
 */
export const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
  {
    variant = "icon",
    lightTheme = "mukta",
    darkTheme = "neelam",
    dark: darkProp,
    onDarkChange,
    label = "Dark mode",
    size = "md",
    className,
    onClick,
    ...props
  },
  ref,
) {
  const ctx = useOptionalSpatikaTheme();
  const [local, setLocal] = React.useState(false);
  const dark = darkProp ?? (ctx ? isDarkTheme(ctx.theme) || ctx.theme === darkTheme : local);

  const setDark = (next: boolean) => {
    onDarkChange?.(next);
    if (darkProp !== undefined) return;
    if (ctx) ctx.setTheme(next ? darkTheme : lightTheme);
    else setLocal(next);
  };

  if (variant === "switch") {
    return (
      <label data-slot="theme-toggle" data-variant="switch" className={cn("spk-theme-toggle-row", className)}>
        <span className="spk-theme-toggle-row-label">
          <span className="spk-theme-toggle-icons" data-dark={dark || undefined} aria-hidden>
            <Sun className="spk-theme-toggle-sun" />
            <Moon className="spk-theme-toggle-moon" />
          </span>
          {label}
        </span>
        <Switch
          ref={ref}
          size="sm"
          checked={dark}
          onCheckedChange={setDark}
          onClick={onClick}
          {...props}
        />
      </label>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      data-slot="theme-toggle"
      data-variant="icon"
      aria-pressed={dark}
      aria-label={typeof label === "string" ? label : "Dark mode"}
      className={cn(
        "spk-btn spk-btn--secondary",
        size === "sm" ? "spk-btn--icon-sm" : "spk-btn--icon",
        "spk-theme-toggle",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setDark(!dark);
      }}
      {...props}
    >
      <span className="spk-theme-toggle-icons" data-dark={dark || undefined} aria-hidden>
        <Sun className="spk-theme-toggle-sun" />
        <Moon className="spk-theme-toggle-moon" />
      </span>
    </button>
  );
});
