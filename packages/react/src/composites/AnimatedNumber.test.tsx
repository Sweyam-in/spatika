import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnimatedNumber } from "./AnimatedNumber";

function mockMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduce, addEventListener() {}, removeEventListener() {} }) as never;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("AnimatedNumber", () => {
  it("exposes only the final formatted value to assistive tech", () => {
    mockMotion(true);
    render(<AnimatedNumber value={12840} format="currency" precision={0} />);
    expect(screen.getByText("$12,840", { selector: ".sr-only" })).toBeInTheDocument();
    expect(screen.getByText("$12,840", { selector: "[aria-hidden]" })).toBeInTheDocument();
  });

  it("skips the tween under reduced motion", () => {
    mockMotion(true);
    const { container } = render(<AnimatedNumber value={500} />);
    expect(container.querySelector("[aria-hidden]")).toHaveTextContent("500");
  });

  it("counts up from zero and lands exactly on the value", () => {
    mockMotion(false);
    let now = 0;
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => (frames.push(cb), frames.length));
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    const { container } = render(<AnimatedNumber value={1000} duration={1000} />);
    const text = () => container.querySelector("[aria-hidden]")!.textContent;
    expect(text()).toBe("0");
    now = 200;
    act(() => frames.shift()!(now));
    const mid = Number(text()!.replace(/,/g, ""));
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1000);
    now = 1000;
    act(() => frames.shift()!(now));
    expect(text()).toBe("1,000");
  });

  it("shows the first value immediately when fromZero is off", () => {
    mockMotion(false);
    const { container } = render(<AnimatedNumber value={42} fromZero={false} />);
    expect(container.querySelector("[aria-hidden]")).toHaveTextContent("42");
  });
});
