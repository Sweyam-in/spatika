import * as React from "react";
import type { ReactNode } from "react";
import { Check, ChevronDown, ChevronsUpDown, PanelLeft, Plus, Search, X } from "lucide-react";
import { cn } from "../lib/cn";
import { Slot } from "../lib/slot";
import { getInitials } from "../lib/avatar-utils";
import { Sheet, SheetContent } from "../primitives/Sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/Tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "../primitives/Avatar";
import { Kbd } from "../primitives/Kbd";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../primitives/DropdownMenu";

/* ─── Context ───────────────────────────────────────────────────────────── */

type AppShellContextValue = {
  /** Desktop rail collapsed. */
  collapsed: boolean;
  setCollapsed: (next: boolean) => void;
  /** Mobile navigation sheet open. */
  mobileOpen: boolean;
  setMobileOpen: (next: boolean) => void;
  /** Collapse on desktop, open the sheet on smaller screens. */
  toggleSidebar: () => void;
  /** True while rendering inside the mobile sheet. */
  inSheet: boolean;
};

const AppShellContext = React.createContext<AppShellContextValue | null>(null);

/** Shell state for custom controls. Returns `null` outside an `AppShell`. */
export function useAppShell() {
  return React.useContext(AppShellContext);
}

const DESKTOP_QUERY = {
  lg: "(min-width: 1024px)",
  md: "(min-width: 768px)",
} as const;

function isDesktopViewport(breakpoint: keyof typeof DESKTOP_QUERY) {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(DESKTOP_QUERY[breakpoint]).matches
  );
}

/* ─── AppShell ──────────────────────────────────────────────────────────── */

export type AppShellProps = {
  /** Usually a `<Sidebar>`. Rendered as a rail from `mobileNavBreakpoint` up, and inside a sheet below. */
  sidebar?: ReactNode;
  /** Usually a `<TopBar>`. */
  topbar?: ReactNode;
  /** Bottom navigation for phones (e.g. `MobileTabBar`). */
  mobileNav?: ReactNode;
  children: ReactNode;
  /**
   * `inset` — content sits on a raised panel beside the sidebar (the Spatika default).
   * `flush` — sidebar and content share the canvas, separated by a hairline.
   * `floating` — the sidebar is a rounded panel hovering beside the content (Board style).
   */
  layout?: "inset" | "flush" | "floating";
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  className?: string;
  /** Region density — `compact` suits admin consoles and data tools. */
  density?: "compact" | "comfortable";
  /**
   * Width at which the real sidebar takes over from the bottom bar + drawer.
   * `lg` (default, 1024px) — unchanged, matches existing shells.
   * `md` (768px) — tablets get the persistent sidebar; only phones (<768px) see `mobileNav`.
   */
  mobileNavBreakpoint?: "md" | "lg";
};

/**
 * Application frame: sidebar + top bar + content, with intentional mobile behaviour —
 * the sidebar becomes a sheet, and an optional bottom bar takes over primary navigation.
 */
export function AppShell({
  sidebar,
  topbar,
  mobileNav,
  children,
  layout = "inset",
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  density,
  mobileNavBreakpoint = "lg",
}: AppShellProps) {
  const [innerCollapsed, setInnerCollapsed] = React.useState(defaultCollapsed);
  const collapsed = collapsedProp ?? innerCollapsed;
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (collapsedProp === undefined) setInnerCollapsed(next);
      onCollapsedChange?.(next);
    },
    [collapsedProp, onCollapsedChange],
  );

  const value = React.useMemo<AppShellContextValue>(
    () => ({
      collapsed,
      setCollapsed,
      mobileOpen,
      setMobileOpen,
      toggleSidebar: () =>
        isDesktopViewport(mobileNavBreakpoint) ? setCollapsed(!collapsed) : setMobileOpen(!mobileOpen),
      inSheet: false,
    }),
    [collapsed, setCollapsed, mobileOpen, mobileNavBreakpoint],
  );

  const sheetValue = React.useMemo<AppShellContextValue>(
    () => ({ ...value, collapsed: false, inSheet: true }),
    [value],
  );

  return (
    <AppShellContext.Provider value={value}>
      <div
        data-slot="app-shell"
        data-layout={layout}
        data-collapsed={collapsed ? "true" : "false"}
        data-density={density}
        data-mobile-nav-bp={mobileNavBreakpoint}
        className={cn("spk-app-shell", mobileNav && "spk-app-shell--mobile-nav", className)}
      >
        <a href="#spk-main" className="spk-skip-link">
          Skip to content
        </a>
        {sidebar ? <div className="spk-app-sidebar">{sidebar}</div> : null}
        <div className="spk-app-main">
          {topbar}
          <main id="spk-main" tabIndex={-1} className="spk-app-content">
            {children}
          </main>
        </div>
        {sidebar ? (
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetContent
              side="left"
              hideClose
              className={cn(
                "w-[min(18rem,calc(100vw-3rem))] gap-0 p-0",
                mobileNavBreakpoint === "md" ? "md:hidden" : "lg:hidden",
              )}
            >
              <AppShellContext.Provider value={sheetValue}>{sidebar}</AppShellContext.Provider>
            </SheetContent>
          </Sheet>
        ) : null}
        {mobileNav ? (
          <div className={mobileNavBreakpoint === "md" ? "md:hidden" : "lg:hidden"}>{mobileNav}</div>
        ) : null}
      </div>
    </AppShellContext.Provider>
  );
}

/* ─── Sidebar ───────────────────────────────────────────────────────────── */

export type SidebarProps = {
  /** Top slot — `WorkspaceSwitcher`, `UserMenu` or a brand mark. Shares its row with the collapse toggle. */
  header?: ReactNode;
  /** Above the header — usually `SidebarTabs` to switch between navigation sets. Hidden in the collapsed rail. */
  tabs?: ReactNode;
  /** Below the header — usually `SidebarSearch`. */
  search?: ReactNode;
  /** Bottom slot — `SidebarCard`, `UserMenu`, help, settings. */
  footer?: ReactNode;
  /** Show a collapse toggle beside the header (above it in the collapsed rail). */
  toggle?: boolean;
  /**
   * How the current page is marked. `raised` (default) — Spatika's white pill with the prism rail.
   * `solid` — a filled accent pill with white text, for a bolder, Board-style rail.
   */
  activeStyle?: "solid" | "raised";
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
};

export function Sidebar({
  header,
  tabs,
  search,
  footer,
  toggle = false,
  activeStyle = "raised",
  children,
  className,
  "aria-label": ariaLabel = "Main",
}: SidebarProps) {
  const shell = useAppShell();
  const collapsed = shell?.collapsed ?? false;
  const showToggle = toggle && shell != null && !shell.inSheet;
  return (
    <div
      data-slot="sidebar"
      data-collapsed={collapsed ? "true" : "false"}
      data-active-style={activeStyle}
      className={cn("spk-sidebar", className)}
    >
      {tabs}
      {header || showToggle ? (
        <div className="spk-sidebar-header">
          {header ? <div className="spk-sidebar-header-main">{header}</div> : <div className="flex-1" />}
          {showToggle ? <SidebarToggle /> : null}
        </div>
      ) : null}
      {search}
      <nav aria-label={ariaLabel} className="spk-sidebar-body">
        {children}
      </nav>
      {footer ? <div className="spk-sidebar-footer">{footer}</div> : null}
    </div>
  );
}

/** Collapses the sidebar to its icon rail (opens the sheet on small screens). Renders nothing outside an `AppShell`. */
export function SidebarToggle({ className }: { className?: string }) {
  const shell = useAppShell();
  if (!shell || shell.inSheet) return null;
  return (
    <button
      type="button"
      data-slot="sidebar-toggle"
      aria-label={shell.collapsed ? "Expand sidebar" : "Collapse sidebar"}
      aria-expanded={!shell.collapsed}
      className={cn("spk-btn spk-btn--ghost spk-btn--icon-sm spk-sidebar-toggle", className)}
      onClick={() => shell.setCollapsed(!shell.collapsed)}
    >
      <PanelLeft className="size-4" aria-hidden />
    </button>
  );
}

export type NavSectionProps = {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Trailing action on the section title (add, filter). Not shown on collapsible sections. */
  action?: ReactNode;
  /** The title becomes a button that folds the section away. */
  collapsible?: boolean;
  /** Initial state of a collapsible section. */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Hang the rows off a hairline guide, like a file tree. */
  tree?: boolean;
};

/** True inside a NavSection's `<ul>` — NavItem only renders an `<li>` there. */
const NavListContext = React.createContext(false);

export function NavSection({
  title,
  children,
  className,
  action,
  collapsible = false,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  tree = false,
}: NavSectionProps) {
  const shell = useAppShell();
  const collapsed = shell?.collapsed ?? false;
  const id = React.useId();
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  // The icon rail always shows every item: there is no title to unfold it from.
  const open = collapsed || !collapsible ? true : (openProp ?? innerOpen);
  const panelRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    // A folded section keeps its rows mounted for the animation; `inert` takes them out of tab order.
    if (panelRef.current) panelRef.current.inert = !open;
  }, [open]);
  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };
  const list = (
    <ul aria-labelledby={title && !collapsed ? id : undefined} className="spk-nav-section-list flex flex-col gap-px">
      <NavListContext.Provider value>{children}</NavListContext.Provider>
    </ul>
  );
  return (
    <div
      data-slot="nav-section"
      data-open={open ? "true" : "false"}
      data-tree={tree ? "true" : undefined}
      className={cn("spk-nav-section flex flex-col gap-px", className)}
    >
      {title && !collapsed ? (
        collapsible ? (
          <button type="button" className="spk-nav-section-title" aria-expanded={open} onClick={toggle}>
            <span id={id}>{title}</span>
            <ChevronDown className="spk-nav-section-chevron" aria-hidden />
          </button>
        ) : (
          <div className="spk-nav-section-title justify-between">
            <span id={id}>{title}</span>
            {action}
          </div>
        )
      ) : null}
      {collapsible ? (
        <div ref={panelRef} className="spk-nav-section-panel">
          <div>{list}</div>
        </div>
      ) : (
        list
      )}
    </div>
  );
}

export type NavItemProps = Omit<React.ComponentPropsWithoutRef<"button">, "children"> & {
  icon?: ReactNode;
  label: ReactNode;
  active?: boolean;
  /** Count or badge after the label. */
  meta?: ReactNode;
  /** Link target — renders an `<a>`. For router links use `asChild`. */
  href?: string;
  /** Render the child element (e.g. a router `Link`) with nav-item styling. */
  asChild?: boolean;
  children?: React.ReactElement;
};

/** Sidebar navigation row with the prism-rail active state. Collapses to an icon with tooltip. */
export const NavItem = React.forwardRef<HTMLButtonElement, NavItemProps>(function NavItem(
  { icon, label, active, meta, href, asChild, children, className, onClick, ...props },
  ref,
) {
  const shell = useAppShell();
  const inList = React.useContext(NavListContext);
  const collapsed = shell?.collapsed ?? false;
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (shell?.inSheet && !event.defaultPrevented) shell.setMobileOpen(false);
  };

  const content = (
    <>
      {icon}
      <span className="spk-nav-item-label">{label}</span>
      {meta != null ? (
        <span className="spk-nav-item-meta" aria-hidden={collapsed || undefined}>
          {meta}
        </span>
      ) : null}
    </>
  );

  const shared = {
    className: cn("spk-nav-item", className),
    "data-active": active ? "true" : undefined,
    "data-collapsed": collapsed ? "true" : undefined,
    "aria-current": active ? ("page" as const) : undefined,
  };

  let element: React.ReactElement;
  if (asChild && children) {
    element = (
      <Slot ref={ref as React.Ref<HTMLElement>} {...shared} onClick={handleClick as unknown as React.MouseEventHandler<HTMLElement>}>
        {React.cloneElement(children, undefined, content)}
      </Slot>
    );
  } else if (href) {
    element = (
      <a href={href} {...shared} onClick={handleClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}>
        {content}
      </a>
    );
  } else {
    element = (
      <button ref={ref} type="button" {...shared} onClick={handleClick} {...props}>
        {content}
      </button>
    );
  }

  const item = collapsed ? (
    <Tooltip delayDuration={100}>
      <TooltipTrigger asChild>{element}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  ) : (
    element
  );
  // Outside a NavSection (e.g. a sidebar footer) there is no list to be an item of.
  return inList ? <li className="list-none">{item}</li> : item;
});

/* ─── TopBar ────────────────────────────────────────────────────────────── */

export type TopBarProps = {
  /** Page title or breadcrumb. */
  title?: ReactNode;
  /** Replaces the automatic sidebar toggle. */
  leading?: ReactNode;
  /** Middle slot — usually a `SearchTrigger`. */
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
  /** Hide the sidebar toggle (e.g. when the page has no sidebar). */
  hideSidebarToggle?: boolean;
};

export function TopBar({ title, leading, children, actions, className, hideSidebarToggle }: TopBarProps) {
  const shell = useAppShell();
  return (
    <header data-slot="top-bar" className={cn("spk-topbar", className)}>
      {leading ??
        (shell && !hideSidebarToggle ? (
          <button
            type="button"
            className="spk-btn spk-btn--ghost spk-btn--icon-sm spk-topbar-toggle -ml-1 text-fg-secondary hover:text-fg"
            aria-label={shell.collapsed ? "Expand sidebar" : "Toggle sidebar"}
            onClick={shell.toggleSidebar}
          >
            <PanelLeft className="size-4" />
          </button>
        ) : null)}
      {title ? <div className="flex min-w-0 items-center gap-2 text-body font-medium text-fg">{title}</div> : null}
      <div className="flex min-w-0 flex-1 items-center justify-center">{children}</div>
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </header>
  );
}

/* ─── SearchTrigger ─────────────────────────────────────────────────────── */

export type SearchTriggerProps = Omit<React.ComponentPropsWithoutRef<"button">, "children"> & {
  placeholder?: string;
  /** Opens the palette. Also fired by the ⌘K / Ctrl+K hotkey when `hotkey` is on. */
  onOpen: () => void;
  hotkey?: boolean;
};

/** ⌘K / Ctrl+K opens the palette. Returns whether the platform is a Mac, for the key hint. */
function useSearchHotkey(onOpen: () => void, enabled: boolean) {
  const [mac, setMac] = React.useState(true);
  React.useEffect(() => {
    setMac(typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);
  React.useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpen();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [enabled, onOpen]);
  return mac;
}

/** Field-shaped button that opens a command palette. */
export function SearchTrigger({ placeholder = "Search…", onOpen, hotkey = true, className, ...props }: SearchTriggerProps) {
  const mac = useSearchHotkey(onOpen, hotkey);

  return (
    <button
      type="button"
      data-slot="search-trigger"
      aria-label={placeholder}
      aria-keyshortcuts={hotkey ? (mac ? "Meta+K" : "Control+K") : undefined}
      className={cn(
        "spk-field spk-field--sm w-full max-w-[26rem] cursor-pointer gap-2 bg-surface-subtle text-fg-tertiary shadow-none hover:text-fg-secondary",
        className,
      )}
      onClick={onOpen}
      {...props}
    >
      <Search className="size-3.5 shrink-0" aria-hidden />
      <span className="flex-1 truncate text-left">{placeholder}</span>
      {hotkey ? <Kbd className="max-sm:hidden">{mac ? "⌘K" : "Ctrl K"}</Kbd> : null}
    </button>
  );
}

/* ─── Sidebar search, tabs and card ─────────────────────────────────────── */

export type SidebarSearchProps = SearchTriggerProps;

/**
 * Board's "Quick Search" row for the `Sidebar` `search` slot: a sunken pill with the ⌘K hint that
 * folds to a round search button in the collapsed rail.
 */
export function SidebarSearch({ placeholder = "Quick search", onOpen, hotkey = true, className, ...props }: SidebarSearchProps) {
  const shell = useAppShell();
  const collapsed = shell?.collapsed ?? false;
  const mac = useSearchHotkey(onOpen, hotkey);
  const button = (
    <button
      type="button"
      data-slot="sidebar-search"
      aria-label={placeholder}
      aria-keyshortcuts={hotkey ? (mac ? "Meta+K" : "Control+K") : undefined}
      className={cn("spk-field spk-sidebar-search w-full cursor-pointer gap-2 text-fg-tertiary shadow-none hover:text-fg-secondary", className)}
      onClick={onOpen}
      {...props}
    >
      <Search className="size-3.5 shrink-0" aria-hidden />
      <span className="spk-nav-fade flex-1 truncate text-left text-body">{placeholder}</span>
      {hotkey ? <Kbd className="spk-nav-fade">{mac ? "⌘K" : "Ctrl K"}</Kbd> : null}
    </button>
  );
  if (!collapsed) return button;
  return (
    <Tooltip delayDuration={100}>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{placeholder}</TooltipContent>
    </Tooltip>
  );
}

export type SidebarTab = { value: string; label: string; icon: ReactNode };

export type SidebarTabsProps = {
  items: SidebarTab[];
  value: string;
  onValueChange: (value: string) => void;
  /** Names the tab row for assistive tech. */
  "aria-label"?: string;
  className?: string;
};

/**
 * Icon tabs for the `Sidebar` `tabs` slot — switch between navigation sets (Home, Chat, Team).
 * The current tab widens to show its name; the others stay icons. Arrow keys move between tabs.
 */
export function SidebarTabs({ items, value, onValueChange, "aria-label": ariaLabel = "Sections", className }: SidebarTabsProps) {
  const refs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    onValueChange(items[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label={ariaLabel} data-slot="sidebar-tabs" className={cn("spk-sidebar-tabs", className)}>
      {items.map((item, index) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className="spk-sidebar-tab"
            onClick={() => onValueChange(item.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {item.icon}
            <span className="spk-sidebar-tab-label">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export type SidebarCardProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Leading artwork or icon. */
  icon?: ReactNode;
  /** Usually one `Button`. */
  action?: ReactNode;
  /** Shows a dismiss button. */
  onDismiss?: () => void;
  className?: string;
};

/** A notice pinned above the sidebar footer — an upgrade, a trial, a new feature. Hidden in the collapsed rail. */
export function SidebarCard({ title, description, icon, action, onDismiss, className }: SidebarCardProps) {
  const shell = useAppShell();
  const collapsed = shell?.collapsed ?? false;
  return (
    <section data-slot="sidebar-card" aria-hidden={collapsed || undefined} className={cn("spk-sidebar-card", className)}>
      {icon ? <div className="text-accent-text">{icon}</div> : null}
      <div className="min-w-0 pr-5">
        <p className="text-body font-medium text-fg">{title}</p>
        {description ? <p className="mt-0.5 text-body-sm text-fg-secondary">{description}</p> : null}
      </div>
      {action ? <div className="grid">{action}</div> : null}
      {onDismiss ? (
        <button
          type="button"
          aria-label="Dismiss"
          className="spk-btn spk-btn--ghost spk-btn--icon-xs absolute top-2 right-2 text-fg-tertiary"
          onClick={onDismiss}
        >
          <X className="size-3.5" aria-hidden />
        </button>
      ) : null}
    </section>
  );
}

/* ─── WorkspaceSwitcher ─────────────────────────────────────────────────── */

export type Workspace = { id: string; name: string; description?: string; logo?: ReactNode };

export type WorkspaceSwitcherProps = {
  workspaces: Workspace[];
  value: string;
  onValueChange: (id: string) => void;
  onCreate?: () => void;
  createLabel?: string;
  className?: string;
};

function WorkspaceMark({ workspace, size = "md" }: { workspace?: Workspace; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[var(--spk-radius-sm)] bg-accent-solid font-semibold text-primary-foreground shadow-[var(--spk-facet-strong)]",
        size === "md" ? "size-6 text-caption" : "size-5 text-[0.625rem]",
      )}
    >
      {workspace?.logo ?? getInitials(workspace?.name ?? "").slice(0, 1)}
    </span>
  );
}

export function WorkspaceSwitcher({
  workspaces,
  value,
  onValueChange,
  onCreate,
  createLabel = "New workspace",
  className,
}: WorkspaceSwitcherProps) {
  const shell = useAppShell();
  const collapsed = shell?.collapsed ?? false;
  const current = workspaces.find((w) => w.id === value) ?? workspaces[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-slot="workspace-switcher"
          aria-label={`Workspace: ${current?.name ?? ""}`}
          className={cn("spk-nav-item text-fg before:hidden", className)}
          data-collapsed={collapsed ? "true" : undefined}
        >
          <WorkspaceMark workspace={current} />
          <span className="spk-nav-item-label font-semibold">{current?.name}</span>
          <ChevronsUpDown className="spk-nav-fade ml-auto size-3.5" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        {workspaces.map((workspace) => (
          <DropdownMenuItem key={workspace.id} onSelect={() => onValueChange(workspace.id)}>
            <WorkspaceMark workspace={workspace} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{workspace.name}</span>
              {workspace.description ? <span className="block truncate text-caption text-fg-tertiary">{workspace.description}</span> : null}
            </span>
            {workspace.id === current?.id ? <Check className="size-4 text-accent-text" aria-hidden /> : null}
          </DropdownMenuItem>
        ))}
        {onCreate ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onCreate}>
              <Plus aria-hidden />
              {createLabel}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ─── UserMenu ──────────────────────────────────────────────────────────── */

export type UserMenuProps = {
  name: string;
  email?: string;
  avatarSrc?: string;
  /** `DropdownMenuItem`s rendered in the menu. */
  children?: ReactNode;
  className?: string;
  /** `row` shows name + email (sidebar footer); `avatar` shows only the avatar (top bar). */
  variant?: "row" | "avatar";
};

export function UserMenu({ name, email, avatarSrc, children, className, variant = "row" }: UserMenuProps) {
  const shell = useAppShell();
  const compact = variant === "avatar";
  const collapsed = shell?.collapsed ?? false;
  const avatar = (
    <Avatar size="sm">
      {avatarSrc ? <AvatarImage src={avatarSrc} alt="" /> : null}
      <AvatarFallback className="text-[0.625rem]">{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-slot="user-menu"
          aria-label={`Account: ${name}`}
          data-collapsed={compact || collapsed ? "true" : undefined}
          className={cn(
            variant === "avatar" ? "spk-btn spk-btn--ghost spk-btn--icon rounded-full" : "spk-nav-item before:hidden",
            className,
          )}
        >
          {avatar}
          {!compact ? (
            <span className="spk-nav-fade min-w-0 flex-1 text-left leading-tight">
              <span className="block truncate text-body font-medium text-fg">{name}</span>
              {email ? <span className="block truncate text-caption text-fg-tertiary">{email}</span> : null}
            </span>
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={variant === "avatar" ? "end" : "start"} side={variant === "avatar" ? "bottom" : "top"} className="w-60">
        <div className="px-2 pt-1.5 pb-2">
          <p className="truncate text-body font-medium text-fg">{name}</p>
          {email ? <p className="truncate text-caption text-fg-tertiary">{email}</p> : null}
        </div>
        <DropdownMenuSeparator />
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
