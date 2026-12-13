/**
 * Visual consistency guard. Components look like one family only while they draw from the
 * same roles: elevation, radius, overlay padding and the type scale. These checks fail when
 * a recipe or component slips back to a one-off value.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const tokensDir = join(here, "../../../tokens/src");
const reactDir = join(here, "..");

/** Product recipes. Marketing and liquid glass carry their own expressive material. */
const RECIPES = ["components.css", "app-components.css", "surfaces.css", "charts.css", "chrome.css", "motion.css", "base.css"];

function stripComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return tsxFiles(path);
    return entry.name.endsWith(".tsx") && !entry.name.includes(".test.") ? [path] : [];
  });
}

describe("visual consistency", () => {
  it("recipes use colour tokens, not hex", () => {
    const offenders: string[] = [];
    for (const file of RECIPES) {
      const lines = stripComments(readFileSync(join(tokensDir, file), "utf8")).split("\n");
      lines.forEach((line, i) => {
        // #000 inside a mask is an alpha ramp, not a colour.
        if (/#000\b/.test(line) && !/#[0-9a-f]{4,8}\b/i.test(line.replace(/#000\b/g, ""))) return;
        // Chart labels on a filled mark are re-inked at runtime from the mark's lightness.
        if (file === "charts.css" && /fill: #ffffff;/.test(line)) return;
        if (/#[0-9a-f]{3,8}\b/i.test(line)) offenders.push(`${file}:${i + 1} ${line.trim()}`);
      });
    }
    expect(offenders).toEqual([]);
  });

  it("recipes pick an elevation role instead of a raw shadow size", () => {
    const offenders = RECIPES.flatMap((file) =>
      stripComments(readFileSync(join(tokensDir, file), "utf8"))
        .split("\n")
        .map((line, i) => [line, i] as const)
        .filter(([line]) => /var\(--spk-shadow-(md|lg|xl)\)/.test(line))
        .map(([line, i]) => `${file}:${i + 1} ${line.trim()}`),
    );
    expect(offenders).toEqual([]);
  });

  it("overlays, surfaces and modals read their role radius", () => {
    const surfaces = readFileSync(join(tokensDir, "surfaces.css"), "utf8");
    const components = readFileSync(join(tokensDir, "components.css"), "utf8");
    expect(surfaces).toMatch(/\.spk-overlay \{[^}]*border-radius: var\(--spk-radius-overlay\)/);
    expect(surfaces).toMatch(/\.spk-surface \{[^}]*border-radius: var\(--spk-radius-surface\)/);
    expect(surfaces).toMatch(/\.spk-item \{[^}]*border-radius: var\(--spk-radius-item\)/);
    expect(components).toMatch(/\.spk-dialog \{[^}]*border-radius: var\(--spk-radius-modal\)/);
    for (const control of ["spk-btn", "spk-field", "spk-segmented"]) {
      expect(components).toMatch(new RegExp(`\\.${control} \\{[^}]*border-radius: var\\(--spk-radius-control\\)`));
    }
  });

  it("each surface recipe is defined once", () => {
    const surfaces = stripComments(readFileSync(join(tokensDir, "surfaces.css"), "utf8"));
    for (const variant of ["default", "raised", "subtle"]) {
      const blocks = surfaces.match(new RegExp(`\\n\\s*\\.spk-surface--${variant} \\{`, "g")) ?? [];
      expect(blocks, `.spk-surface--${variant}`).toHaveLength(1);
    }
  });

  it("components use the Spatika type scale, not generic text sizes", () => {
    const offenders = tsxFiles(reactDir).flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .map((line, i) => [line, i] as const)
        .filter(([line]) => /(^|[\s"'`:])text-(xs|sm|base)(?![\w-])/.test(line))
        .map(([, i]) => `${file.slice(reactDir.length + 1)}:${i + 1}`),
    );
    expect(offenders).toEqual([]);
  });

  it("overlays pad by content model, not by hand", () => {
    const offenders = tsxFiles(reactDir).flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .map((line, i) => [line, i] as const)
        .filter(([line]) => /spk-overlay(?!-)/.test(line) && /(^|[\s"'`])(p|px|py)-\d/.test(line))
        .filter(([line]) => !/\bp-0\b/.test(line))
        .map(([, i]) => `${file.slice(reactDir.length + 1)}:${i + 1}`),
    );
    expect(offenders).toEqual([]);
  });
});
