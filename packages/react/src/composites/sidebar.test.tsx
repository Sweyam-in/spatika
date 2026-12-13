import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell, NavItem, NavSection, Sidebar, SidebarCard, SidebarSearch, SidebarTabs } from "./AppShell";

function Shell({ defaultCollapsed = false, children }: { defaultCollapsed?: boolean; children?: React.ReactNode }) {
  return (
    <AppShell
      defaultCollapsed={defaultCollapsed}
      sidebar={
        <Sidebar toggle search={<SidebarSearch hotkey={false} onOpen={() => undefined} />} footer={children}>
          <NavSection>
            <NavItem label="Home" meta="152" active />
            <NavItem label="Calendar" />
          </NavSection>
          <NavSection title="Workspace" collapsible tree>
            <NavItem label="Settings" />
          </NavSection>
        </Sidebar>
      }
    >
      <p>Content</p>
    </AppShell>
  );
}

describe("Sidebar", () => {
  it("marks the current page with Spatika's raised pill by default", () => {
    const { container } = render(<Shell />);
    expect(container.querySelector('[data-slot="sidebar"]')).toHaveAttribute("data-active-style", "raised");
    expect(screen.getByRole("button", { name: /Home/ })).toHaveAttribute("aria-current", "page");
  });

  it("collapses to the rail from its own toggle and keeps labels for assistive tech", () => {
    const { container } = render(<Shell />);
    const toggle = screen.getAllByRole("button", { name: "Collapse sidebar" })[0]!;
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggle);
    expect(container.querySelector('[data-slot="sidebar"]')).toHaveAttribute("data-collapsed", "true");
    // Labels stay mounted (they fade), so names do not change while the rail animates.
    expect(screen.getByRole("button", { name: /Calendar/ })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Expand sidebar" })[0]).toHaveAttribute("aria-expanded", "false");
  });

  it("folds a collapsible section and takes its rows out of the tab order", () => {
    const { container } = render(<Shell />);
    const title = screen.getByRole("button", { name: "Workspace" });
    expect(title).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(title);
    expect(title).toHaveAttribute("aria-expanded", "false");
    const panel = container.querySelector<HTMLElement>(".spk-nav-section-panel")!;
    expect(panel.inert).toBe(true);
    expect(container.querySelector('[data-slot="nav-section"][data-tree="true"]')).toHaveAttribute("data-open", "false");
  });

  it("dismisses the sidebar card and hides it from assistive tech in the rail", () => {
    const onDismiss = vi.fn();
    const { unmount } = render(<Shell><SidebarCard title="Try the planner" onDismiss={onDismiss} /></Shell>);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    unmount();
    const { container } = render(<Shell defaultCollapsed><SidebarCard title="Try the planner" /></Shell>);
    expect(container.querySelector('[data-slot="sidebar-card"]')).toHaveAttribute("aria-hidden", "true");
  });
});

describe("SidebarTabs", () => {
  const items = [
    { value: "home", label: "Home", icon: <svg /> },
    { value: "inbox", label: "Inbox", icon: <svg /> },
    { value: "team", label: "Team", icon: <svg /> },
  ];

  it("is a tablist with one tab in the tab order and arrow-key movement", () => {
    const onValueChange = vi.fn();
    render(<SidebarTabs items={items} value="home" onValueChange={onValueChange} />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1]);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs[0]!, { key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenLastCalledWith("team");
    fireEvent.keyDown(tabs[0]!, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith("inbox");
    fireEvent.click(tabs[2]!);
    expect(onValueChange).toHaveBeenLastCalledWith("team");
  });
});
