import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePresence } from "./use-presence";

function Probe({ open }: { open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { present, state } = usePresence(open, ref);
  return present ? <div ref={ref} data-testid="node" data-state={state} /> : null;
}

function mockAnimation(name: string) {
  const real = window.getComputedStyle;
  return vi
    .spyOn(window, "getComputedStyle")
    .mockImplementation((el: Element) => ({ ...real(el), animationName: name }) as CSSStyleDeclaration);
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("usePresence", () => {
  it("mounts open and unmounts at once when there is no exit animation", () => {
    const { rerender } = render(<Probe open />);
    expect(screen.getByTestId("node").dataset.state).toBe("open");
    rerender(<Probe open={false} />);
    expect(screen.queryByTestId("node")).toBeNull();
  });

  it("stays mounted as closed until the exit animation ends", () => {
    mockAnimation("spk-pop-out");
    const { rerender } = render(<Probe open />);
    rerender(<Probe open={false} />);
    const node = screen.getByTestId("node");
    expect(node.dataset.state).toBe("closed");
    fireEvent.animationEnd(node);
    expect(screen.queryByTestId("node")).toBeNull();
  });

  it("reopening during the exit keeps the node and returns it to open", () => {
    mockAnimation("spk-pop-out");
    const { rerender } = render(<Probe open />);
    rerender(<Probe open={false} />);
    rerender(<Probe open />);
    expect(screen.getByTestId("node").dataset.state).toBe("open");
  });

  it("never gets stuck when animationend is missed", () => {
    vi.useFakeTimers();
    mockAnimation("spk-pop-out");
    const { rerender } = render(<Probe open />);
    rerender(<Probe open={false} />);
    expect(screen.getByTestId("node")).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByTestId("node")).toBeNull();
  });

  it("closes instantly under reduced motion", () => {
    mockAnimation("spk-pop-out");
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), media: query }));
    const { rerender } = render(<Probe open />);
    rerender(<Probe open={false} />);
    expect(screen.queryByTestId("node")).toBeNull();
  });
});
