import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SpatikaThemeProvider, useSpatikaTheme } from "../theme/SpatikaThemeProvider";
import { BarList } from "./BarList";
import { Carousel } from "./Carousel";
import { ContributionGraph } from "./ContributionGraph";
import { Meter } from "./Meter";
import { ThemeToggle } from "./ThemeToggle";

describe("BarList", () => {
  const items = [
    { label: "Mobile", value: 31 },
    { label: "Desktop", value: 61 },
    { label: "Tablet", value: 8 },
  ];

  it("sorts rows biggest first and scales bars to the largest value", () => {
    const { container } = render(<BarList items={items} valueFormatter={(v) => `${v}%`} />);
    const rows = screen.getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual(["Desktop61%", "Mobile31%", "Tablet8%"]);
    const bars = container.querySelectorAll<HTMLElement>(".spk-bar-list-bar");
    expect(bars[0]!.style.getPropertyValue("--spk-bar-rest")).toBe("0%");
    expect(bars[2]!.getAttribute("aria-hidden")).toBe("true");
  });

  it("keeps the given order and makes rows buttons when clickable", () => {
    const onItemClick = vi.fn();
    render(<BarList items={items} sortOrder="none" onItemClick={onItemClick} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons[0]).toHaveTextContent("Mobile");
    fireEvent.click(buttons[1]!);
    expect(onItemClick).toHaveBeenCalledWith(items[1]);
  });
});

describe("Meter", () => {
  it("is a meter named by its label with value text", () => {
    render(<Meter label="Storage" value={7.2} max={10} valueLabel={(v, max) => `${v} of ${max} GB`} />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter).toHaveAttribute("aria-valuenow", "7.2");
    expect(meter).toHaveAttribute("aria-valuemax", "10");
    expect(meter).toHaveAttribute("aria-valuetext", "7.2 of 10 GB");
  });

  it("turns warning then danger near the limit with tone auto", () => {
    const { container, rerender } = render(<Meter label="Seats" value={50} />);
    const fill = () => container.querySelector<HTMLElement>(".spk-meter-fill")!;
    expect(fill().style.background).toBe("var(--spk-accent)");
    expect(fill().style.transform).toBe("translateX(-50%)");
    rerender(<Meter label="Seats" value={80} />);
    expect(fill().style.background).toBe("var(--spk-warning)");
    rerender(<Meter label="Seats" value={95} />);
    expect(fill().style.background).toBe("var(--spk-danger)");
  });

  it("sums segments and lists them in a legend", () => {
    render(
      <Meter
        label="Storage"
        max={10}
        segments={[
          { label: "Photos", value: 4 },
          { label: "Docs", value: 2 },
        ]}
      />,
    );
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "6");
    expect(screen.getByText("Photos")).toBeInTheDocument();
    expect(screen.getByText("60%")).toBeInTheDocument();
  });
});

describe("ContributionGraph", () => {
  it("summarises the total and buckets days into five shades", () => {
    const { container } = render(
      <ContributionGraph
        weeks={4}
        endDate="2026-03-14"
        data={[
          { date: "2026-03-10", count: 8 },
          { date: "2026-03-11", count: 2 },
          { date: "2026-03-12", count: 1 },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: "11 contributions in the last 4 weeks" })).toBeInTheDocument();
    const grid = container.querySelector(".spk-contrib-grid")!;
    expect(grid.querySelectorAll(".spk-contrib-cell")).toHaveLength(28);
    expect(grid.querySelectorAll('[data-level="4"]')).toHaveLength(1);
    expect(grid.querySelectorAll('[data-level="0"]').length).toBeGreaterThan(20);
  });

  it("shows a day's count on hover", () => {
    const { container } = render(
      <ContributionGraph weeks={2} endDate="2026-03-14" data={[{ date: "2026-03-14", count: 3 }]} locale="en-US" />,
    );
    const hot = container.querySelector('.spk-contrib-grid .spk-contrib-cell:not([data-level="0"])')!;
    fireEvent.pointerEnter(hot);
    expect(container.querySelector(".spk-contrib-tip")).toHaveTextContent("3 contributions on Mar 14, 2026");
  });
});

describe("ThemeToggle", () => {
  function Current() {
    return <output>{useSpatikaTheme().theme}</output>;
  }

  it("switches the provider between the light and dark theme", () => {
    render(
      <SpatikaThemeProvider syncDocument={false}>
        <ThemeToggle />
        <Current />
      </SpatikaThemeProvider>,
    );
    const button = screen.getByRole("button", { name: "Dark mode" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button);
    expect(screen.getByRole("status")).toHaveTextContent("neelam");
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("works as a labelled switch outside a provider", () => {
    const onDarkChange = vi.fn();
    render(<ThemeToggle variant="switch" onDarkChange={onDarkChange} />);
    const toggle = screen.getByRole("switch", { name: "Dark mode" });
    fireEvent.click(toggle);
    expect(onDarkChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });
});

describe("Carousel", () => {
  it("announces slides and disables Previous on the first slide", () => {
    render(
      <Carousel label="Gallery">
        <div>One</div>
        <div>Two</div>
        <div>Three</div>
      </Carousel>,
    );
    expect(screen.getByRole("group", { name: "Gallery" })).toHaveAttribute("aria-roledescription", "carousel");
    expect(screen.getByRole("group", { name: "2 of 3" })).toHaveTextContent("Two");
    expect(screen.getByRole("button", { name: "Previous slide" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Go to slide 1" })).toHaveAttribute("aria-current", "true");
  });

  it("sets slides per view per breakpoint", () => {
    render(
      <Carousel label="Cards" slidesPerView={{ xs: 1, md: 3 }}>
        <div>A</div>
        <div>B</div>
      </Carousel>,
    );
    const root = screen.getByRole("group", { name: "Cards" });
    expect(root.style.getPropertyValue("--spk-carousel-per-xs")).toBe("1");
    expect(root.style.getPropertyValue("--spk-carousel-per-md")).toBe("3");
  });
});
