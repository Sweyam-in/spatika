import { describe, expect, it } from "vitest";
import {
  barValueSide,
  CHART_SHAPE,
  isOuterStackSegment,
  roundedArcPath,
  roundedRectPath,
  stackSeries,
  tileRadius,
} from "./charts";

const arcCount = (d: string) => (d.match(/a/g) ?? []).length;

describe("roundedRectPath sides", () => {
  it("keeps the all-corners path unchanged by default", () => {
    expect(roundedRectPath(0, 0, 20, 40, 4)).toBe(roundedRectPath(0, 0, 20, 40, 4, "all"));
    expect(arcCount(roundedRectPath(0, 0, 20, 40, 4))).toBe(4);
  });

  it("rounds only the value end of a bar", () => {
    const top = roundedRectPath(0, 0, 20, 40, 6, "top");
    expect(arcCount(top)).toBe(2);
    expect(top.startsWith("M6 0")).toBe(true);
    const right = roundedRectPath(0, 0, 40, 20, 6, "right");
    expect(arcCount(right)).toBe(2);
    expect(right.startsWith("M0 0")).toBe(true);
  });

  it("clamps the radius so a thin bar ends in a full round", () => {
    expect(roundedRectPath(0, 0, 8, 40, 6, "top")).toContain("a4 4");
  });

  it("draws a plain rectangle for inner stack segments", () => {
    expect(roundedRectPath(0, 0, 20, 40, 6, "none")).toBe("M0 0 h20 v40 h-20 Z");
  });
});

describe("bar shape helpers", () => {
  it("picks the side a value grows towards", () => {
    expect(barValueSide("vertical", false)).toBe("top");
    expect(barValueSide("vertical", true)).toBe("bottom");
    expect(barValueSide("horizontal", false)).toBe("right");
    expect(barValueSide("horizontal", true)).toBe("left");
  });

  it("rounds only the outer segment of each stack, per sign", () => {
    const stacks = stackSeries([
      [3, -2],
      [4, 5],
      [0, -1],
    ]);
    expect(isOuterStackSegment(stacks, 0, 0)).toBe(false);
    expect(isOuterStackSegment(stacks, 1, 0)).toBe(true);
    expect(isOuterStackSegment(stacks, 2, 0)).toBe(false);
    expect(isOuterStackSegment(stacks, 0, 1)).toBe(false);
    expect(isOuterStackSegment(stacks, 1, 1)).toBe(true);
    expect(isOuterStackSegment(stacks, 2, 1)).toBe(true);
    expect(isOuterStackSegment(stacks, 0, 0, (t) => t === 1)).toBe(true);
  });

  it("scales tile radius with the cell", () => {
    expect(tileRadius(200, 120)).toBe(CHART_SHAPE.tile);
    expect(tileRadius(16, 24)).toBe(4);
    expect(tileRadius(-3, 10)).toBe(0);
  });
});

describe("roundedArcPath", () => {
  it("adds round caps to a ring segment", () => {
    const d = roundedArcPath(50, 50, 30, 40, 0, 90);
    expect((d.match(/A/g) ?? []).length).toBe(4);
    expect(d).toContain("A5 5");
  });

  it("returns nothing for an empty sweep", () => {
    expect(roundedArcPath(50, 50, 30, 40, 10, 10)).toBe("");
  });

  it("collapses a tiny value to a dot instead of inverting", () => {
    const d = roundedArcPath(50, 50, 30, 40, 0, 1);
    expect(d).not.toBe("");
    expect(d).not.toContain("NaN");
  });
});
