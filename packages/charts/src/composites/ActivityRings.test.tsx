import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActivityRings } from "./ActivityRings";

const rings = [
  { label: "Move", value: 420, max: 600 },
  { label: "Exercise", value: 45, max: 30 },
  { label: "Stand", value: 0, max: 12 },
];

describe("ActivityRings", () => {
  it("names every ring with its percentage for assistive tech", () => {
    render(<ActivityRings rings={rings} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Activity rings: Move 70%, Exercise 100%, Stand 0%");
  });

  it("clamps overshoot and lists values in the legend", () => {
    render(<ActivityRings rings={rings} />);
    expect(screen.getByText("Exercise").parentElement).toHaveTextContent("100%");
  });

  it("renders each ring on its own radius, innermost last", () => {
    const { container } = render(<ActivityRings rings={rings} size={100} thickness={10} gap={4} animated={false} />);
    const radii = [...container.querySelectorAll(".spk-rings-arc")].map((el) => Number(el.getAttribute("r")));
    expect(radii).toEqual([45, 31, 17]);
  });

  it("fills arcs immediately when not animated, and from zero when animated", () => {
    const still = render(<ActivityRings rings={rings} animated={false} />);
    expect(still.container.querySelector(".spk-rings-arc")!.getAttribute("stroke-dasharray")).toBe("70 100");
    still.unmount();
    const live = render(<ActivityRings rings={rings} />);
    expect(live.container.querySelector(".spk-rings-arc")!.getAttribute("stroke-dasharray")).toBe("0 100");
  });

  it("supports custom value formatting, centre content and hiding the legend", () => {
    render(
      <ActivityRings rings={rings} animated={false} formatValue={(r) => `${r.value}/${r.max}`}>
        <b>3 goals</b>
      </ActivityRings>,
    );
    expect(screen.getByText("420/600")).toBeInTheDocument();
    expect(screen.getByText("3 goals")).toBeInTheDocument();
  });

  it("can drop the legend", () => {
    const { container } = render(<ActivityRings rings={rings} hideLegend />);
    expect(container.querySelector(".spk-rings-legend")).toBeNull();
  });
});
