#!/usr/bin/env node
/**
 * Prerender: bake each route's rendered React content into its static index.html.
 *
 * `vite-plugin-seo.ts` already writes one index.html per route with the right <title>,
 * description, canonical and JSON-LD, but every body is an empty <div id="root"></div>, so
 * search engines must run JavaScript to see any docs content. This step serves the finished
 * build, opens every route in headless Chromium and copies the rendered #root markup back into
 * that route's index.html. The app still mounts with createRoot, which replaces the markup, so
 * runtime behaviour is unchanged.
 *
 *   node scripts/prerender.mjs [--dir dist] [--strict]
 *
 * - Only the root build (base "/") is prerendered. Versioned snapshots (/docs/vX.Y.Z/, /next/)
 *   are noindex, so they are skipped.
 * - Without a browser the step warns and exits 0, unless --strict or PRERENDER_REQUIRED=1 is
 *   set (the Docker image sets it). Images with a preinstalled Chromium set
 *   PLAYWRIGHT_CHROMIUM_EXECUTABLE, as the e2e config does.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
};

const strict = flag("--strict") || process.env.PRERENDER_REQUIRED === "1";
const dist = path.resolve(option("--dir") ?? process.env.DOCS_OUT_DIR ?? path.join(here, "..", "dist"));
const base = process.env.VITE_BASE_PATH ?? "/";
const EMPTY_ROOT = '<div id="root"></div>';
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY ?? 4);

function fail(message) {
  console.error(`prerender: ${message}`);
  process.exit(1);
}

if (base !== "/") {
  console.log(`prerender: skipped (base "${base}" is a noindex snapshot)`);
  process.exit(0);
}
if (!fs.existsSync(path.join(dist, "index.html"))) fail(`no build found at ${dist}`);

/** Every route that has its own index.html, as a URL path (never the versioned snapshots). */
function collectRoutes(dir = dist, prefix = "") {
  const routes = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const route = `${prefix}/${entry.name}`;
    if (route === "/assets" || route === "/docs" || route === "/next") continue;
    const sub = path.join(dir, entry.name);
    if (fs.existsSync(path.join(sub, "index.html"))) routes.push(route);
    routes.push(...collectRoutes(sub, route));
  }
  return routes;
}

const routes = ["/", ...collectRoutes()];

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};

/** Static server over dist with an SPA fallback, mirroring the nginx config. */
function serve() {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const candidates = [path.join(dist, pathname), path.join(dist, pathname, "index.html")];
    const file = candidates.find((c) => c.startsWith(dist) && fs.existsSync(c) && fs.statSync(c).isFile());
    const target = file ?? path.join(dist, "index.html");
    res.writeHead(200, { "content-type": TYPES[path.extname(target)] ?? "application/octet-stream" });
    fs.createReadStream(target).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  if (strict) fail("playwright is not installed");
  console.warn("prerender: skipped (playwright is not installed)");
  process.exit(0);
}

let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined });
} catch (error) {
  if (strict) fail(`cannot launch Chromium: ${error.message}`);
  console.warn(`prerender: skipped (no Chromium: ${String(error.message).split("\n")[0]})`);
  process.exit(0);
}

const server = await serve();
const origin = `http://127.0.0.1:${server.address().port}`;
const failures = [];
let done = 0;

async function renderRoute(context, path_) {
  const route = path_;
  const file = route === "/" ? path.join(dist, "index.html") : path.join(dist, route, "index.html");
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes(EMPTY_ROOT)) return; // already prerendered

  const page = await context.newPage();
  try {
    // Keep the render hermetic and fast: nothing leaves localhost (analytics, fonts CDN, …).
    await page.route("**/*", (route) =>
      route.request().url().startsWith(origin) ? route.continue() : route.abort(),
    );
    await page.goto(`${origin}${route}`, { waitUntil: "load", timeout: 30_000 });
    await page.waitForFunction(
      () => document.querySelector("#root")?.children.length > 0,
      undefined,
      { timeout: 20_000 },
    );
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.evaluate(() => document.fonts?.ready);
    const markup = await page.evaluate(() => document.getElementById("root").innerHTML);
    const textLength = await page.evaluate(() => document.getElementById("root").innerText.trim().length);
    if (textLength < 80) throw new Error(`rendered only ${textLength} characters of text`);
    fs.writeFileSync(file, html.replace(EMPTY_ROOT, () => `<div id="root">${markup}</div>`));
  } catch (error) {
    failures.push(`${route}: ${String(error.message).split("\n")[0]}`);
  } finally {
    await page.close();
    done += 1;
    if (done % 25 === 0 || done === routes.length) console.log(`prerender: ${done}/${routes.length}`);
  }
}

const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const queue = [...routes];
await Promise.all(
  Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
    while (queue.length) await renderRoute(context, queue.shift());
  }),
);
await browser.close();
server.close();

if (failures.length) {
  console.error(`prerender: ${failures.length} route(s) failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log(`prerender: ${routes.length} routes written to ${dist}`);
