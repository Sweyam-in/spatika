import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChartCard } from "./ChartCard";

describe("ChartCard", () => {
  it("is a region named by its label, with headline, delta and caption", () => {
    render(
      <ChartCard label="Visitors" value={94700} delta={0.082} caption="this year" animated={false}>
        <div>plot</div>
      </ChartCard>,
    );
    const region = screen.getByRole("region", { name: "Visitors" });
    expect(region).toHaveAttribute("data-surface", "well");
    expect(region).toHaveTextContent("94,700");
    expect(region).toHaveTextContent("+8.2%");
    expect(region).toHaveTextContent("this year");
    expect(screen.getByText("plot")).toBeInTheDocument();
  });

  it("counts the headline up but always exposes the final value", () => {
    render(<ChartCard label="Earned so far" value={7462} format="currency" precision={0} />);
    expect(screen.getByText("$7,462", { selector: ".sr-only" })).toBeInTheDocument();
  });

  it("renders per-series stat tiles as a description list with swatches", () => {
    const { container } = render(
      <ChartCard
        label="Visitors"
        animated={false}
        stats={[
          { label: "Organic", value: 50500, color: "var(--chart-4)" },
          { label: "Referral", value: 25900, color: "var(--chart-1)" },
        ]}
      />,
    );
    const terms = container.querySelectorAll("dt");
    expect(terms).toHaveLength(2);
    expect(terms[0]).toHaveTextContent("Organic");
    expect(container.querySelectorAll("dd")[0]).toHaveTextContent("50,500");
    expect(container.querySelector(".spk-chart-card-swatch")).toHaveAttribute("aria-hidden", "true");
  });

  it("renders actions and the white-card surface", () => {
    render(<ChartCard label="Revenue" surface="default" actions={<button type="button">Weekly</button>} />);
    expect(screen.getByRole("button", { name: "Weekly" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Revenue" })).toHaveAttribute("data-surface", "default");
  });
});
