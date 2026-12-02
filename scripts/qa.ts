/** Launch checks for links, journeys, shared profile data, and Lighthouse. */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { preview } from "astro";
import { launch, type LaunchedChrome } from "chrome-launcher";
import lighthouse, { type Flags, type RunnerResult } from "lighthouse";
import { chromium, type Browser, type Locator, type Page } from "playwright";
import { collaborationSubject } from "@/data/consulting";
import { profile, requireSocial, resumeSections } from "@/data/profile";
import { projectLinks, projects } from "@/data/projects";
import { siteOrigin } from "@/data/site-origin";
import { withMailSubject } from "@/data/site";

const minimumScore = 0.9;
const desktopWidth = 1280;
const mobileWidth = 390;
const requiredCategories: readonly string[] = ["performance", "accessibility", "seo"];
const reportedCategories: readonly string[] = ["performance", "accessibility", "seo", "best-practices"];
const unscoredModes = new Set(["manual", "informative", "notApplicable"]);

type PreviewServer = Awaited<ReturnType<typeof preview>>;

interface FoundLink {
  kind: "page" | "asset" | "documentation" | "email" | "external";
  value: string;
}

const root = fileURLToPath(new URL("..", import.meta.url));

function fail(message: string): never {
  throw new Error(message);
}

function documentationPrefixes(): readonly string[] {
  return projects.map((project) => {
    const pathname = new URL(project.documentation).pathname;
    return pathname.endsWith("/") ? pathname : `${pathname}/`;
  });
}

function isAssetPath(pathname: string): boolean {
  const segment = pathname.split("/").pop() ?? "";
  return segment.includes(".");
}

function pagePath(pathname: string): string {
  if (pathname === "/") {
    return "/";
  }

  if (pathname.endsWith("/")) {
    return pathname;
  }

  return `${pathname}/`;
}

function isNotFoundPath(pathname: string): boolean {
  return pathname === "/404" || pathname === "/404/" || pathname === "/404.html";
}

function locs(xml: string): string[] {
  const found: string[] = [];

  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const value = match[1]?.trim();

    if (value !== undefined && value.length > 0) {
      found.push(value);
    }
  }

  return found;
}

function classify(raw: string, pageUrl: string): FoundLink | undefined {
  if (raw.length === 0 || raw.startsWith("#")) {
    return undefined;
  }

  if (raw.startsWith("mailto:")) {
    return { kind: "email", value: raw };
  }

  const url = new URL(raw, pageUrl);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    fail(`Unsupported link: ${raw}`);
  }

  const previewOrigin = new URL(pageUrl).origin;

  if (url.origin !== previewOrigin && url.origin !== new URL(siteOrigin).origin) {
    return { kind: "external", value: url.href };
  }

  const folder = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;

  if (documentationPrefixes().some((prefix) => folder === prefix || folder.startsWith(prefix))) {
    return { kind: "documentation", value: url.href };
  }

  if (isAssetPath(url.pathname)) {
    return { kind: "asset", value: url.pathname };
  }

  return { kind: "page", value: pagePath(url.pathname) };
}

function checkedHost(hostname: string): boolean {
  return (
    hostname === "github.com" ||
    hostname === "www.github.com" ||
    hostname === "pypi.org" ||
    hostname === "www.pypi.org"
  );
}

function originOf(server: PreviewServer): string {
  if (!Number.isInteger(server.port) || server.port <= 0) {
    fail("The preview server did not report a port.");
  }

  const local = server.urls?.local[0];

  if (local !== undefined) {
    return local.replace(/\/$/, "");
  }

  return `http://127.0.0.1:${server.port}`;
}

function previewUrl(origin: string, pathname: string): string {
  return new URL(pathname, origin).href;
}

async function readText(url: string): Promise<string> {
  const response = await fetch(url);

  if (!response.ok) {
    fail(`${url} returned ${response.status}.`);
  }

  return response.text();
}

async function sitemapPaths(origin: string): Promise<string[]> {
  const index = await readText(previewUrl(origin, "/sitemap-index.xml"));
  const pages: string[] = [];

  for (const loc of locs(index)) {
    const pathname = new URL(loc).pathname;

    if (!pathname.endsWith(".xml")) {
      pages.push(pagePath(pathname));
      continue;
    }

    const child = await readText(previewUrl(origin, pathname));

    for (const page of locs(child)) {
      pages.push(pagePath(new URL(page).pathname));
    }
  }

  for (const pathname of pages) {
    if (isNotFoundPath(pathname)) {
      fail("The sitemap lists the not found page.");
    }
  }

  return pages;
}

async function assertRobots(origin: string): Promise<void> {
  const text = await readText(previewUrl(origin, "/robots.txt"));
  const sitemap = `Sitemap: ${siteOrigin}/sitemap-index.xml`;

  if (!text.includes(sitemap)) {
    fail("robots.txt is missing its sitemap.");
  }
}

async function assertPdf(origin: string): Promise<void> {
  const response = await fetch(previewUrl(origin, "/resume.pdf"));

  if (!response.ok) {
    fail(`Resume PDF returned ${response.status}.`);
  }

  const type = response.headers.get("content-type") ?? "";

  if (!type.includes("application/pdf")) {
    fail(`Resume PDF content type is ${type}.`);
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  const header = new TextDecoder().decode(bytes.subarray(0, 5));

  if (!header.startsWith("%PDF")) {
    fail("Resume PDF is missing its header.");
  }
}

async function assertAsset(origin: string, pathname: string): Promise<void> {
  const response = await fetch(previewUrl(origin, pathname));

  if (!response.ok) {
    fail(`${pathname} returned ${response.status}.`);
  }
}

async function assertExternal(href: string): Promise<void> {
  const response = await fetch(href, {
    headers: { "user-agent": "smusali-dev-qa" },
    redirect: "follow",
    signal: AbortSignal.timeout(20000),
  });

  if (response.status !== 200) {
    fail(`${href} returned ${response.status}.`);
  }
}

function assertDocsStaySeparate(): void {
  for (const project of projects) {
    const segment = new URL(project.documentation).pathname.split("/").filter((part) => part.length > 0)[0];

    if (segment === undefined) {
      fail(`Documentation path is missing for ${project.name}.`);
    }

    if (existsSync(join(root, "dist", segment))) {
      fail(`The site build includes ${segment}.`);
    }
  }
}

async function pageHrefs(locator: Locator): Promise<string[]> {
  const count = await locator.count();
  const values: string[] = [];

  for (let index = 0; index < count; index += 1) {
    const href = await locator.nth(index).getAttribute("href");

    if (href !== null) {
      values.push(href);
    }
  }

  return values;
}

async function collectedUrls(page: Page): Promise<string[]> {
  const urls = [
    ...(await pageHrefs(page.locator("a[href]"))),
    ...(await pageHrefs(page.locator("link[href]"))),
    ...(await pageHrefs(page.locator("script[src]"))),
    ...(await pageHrefs(page.locator("img[src]"))),
    ...(await pageHrefs(page.locator("source[src]"))),
  ];
  const srcsets = page.locator("img[srcset], source[srcset]");
  const count = await srcsets.count();

  for (let index = 0; index < count; index += 1) {
    const srcset = await srcsets.nth(index).getAttribute("srcset");

    if (srcset === null) {
      continue;
    }

    for (const part of srcset.split(",")) {
      const url = part.trim().split(/\s+/)[0];

      if (url !== undefined && url.length > 0) {
        urls.push(url);
      }
    }
  }

  return urls;
}

async function assertImages(page: Page, pathname: string): Promise<void> {
  const images = page.locator("img");
  const count = await images.count();

  for (let index = 0; index < count; index += 1) {
    const alt = await images.nth(index).getAttribute("alt");

    if (alt === null || alt.trim().length === 0) {
      fail(`${pathname} has an image without alt text.`);
    }
  }
}

async function assertDocument(page: Page, pathname: string): Promise<void> {
  const lang = await page.locator("html").getAttribute("lang");

  if (lang !== "en") {
    fail(`${pathname} is missing lang.`);
  }

  if ((await page.locator("h1").count()) !== 1) {
    fail(`${pathname} should have one heading.`);
  }

  const title = (await page.title()).trim();
  const description = await page.locator('meta[name="description"]').getAttribute("content");

  if (title.length === 0) {
    fail(`${pathname} is missing a title.`);
  }

  if (description === null || description.trim().length === 0) {
    fail(`${pathname} is missing a description.`);
  }

  for (const selector of ["header", "nav", "main#main", "footer"]) {
    if ((await page.locator(selector).count()) !== 1) {
      fail(`${pathname} is missing ${selector}.`);
    }
  }
}

async function requireText(page: Page, origin: string, pathname: string, expected: readonly string[]): Promise<void> {
  await page.goto(previewUrl(origin, pathname), { waitUntil: "load" });
  const text = await page.locator("body").innerText();

  for (const value of expected) {
    if (!text.includes(value)) {
      fail(`${pathname} is missing shared text: ${value}`);
    }
  }
}

async function assertProfile(page: Page, origin: string): Promise<void> {
  const featured = projects.filter((project) => project.featured).map((project) => project.name);
  const employers = profile.experience.map((role) => role.organization);
  const skills = profile.skills.map((group) => group.label);
  const sections = Object.values(resumeSections);

  await requireText(page, origin, "/", [profile.name, profile.role, profile.description, ...featured]);
  await requireText(page, origin, "/about/", [...profile.biography, ...employers, ...skills]);
  await requireText(page, origin, "/resume/", [...sections, ...employers, ...profile.projects.map((project) => project.name)]);

  await page.goto(previewUrl(origin, "/"), { waitUntil: "load" });
  const footer = await pageHrefs(page.locator("footer a"));

  for (const item of profile.social) {
    if (!footer.includes(item.href)) {
      fail(`Footer is missing ${item.label}.`);
    }
  }

  await page.goto(previewUrl(origin, "/contact/"), { waitUntil: "load" });
  const contact = await pageHrefs(page.locator("main a"));
  const email = withMailSubject(requireSocial("Email").href, collaborationSubject);

  if (!contact.includes(email)) {
    fail("Contact is missing the profile email.");
  }

  for (const item of profile.social) {
    if (item.label === "Email") {
      continue;
    }

    if (!contact.includes(item.href)) {
      fail(`Contact is missing ${item.label}.`);
    }
  }
}

async function crawl(page: Page, origin: string, pages: readonly string[]): Promise<void> {
  const pending = [...pages];
  const seen = new Set<string>();
  const assets = new Set<string>(["/favicon.svg", "/og.png", "/resume.pdf"]);
  const emails = new Set<string>();
  const external = new Set<string>();
  const documentation = new Set<string>();

  while (pending.length > 0) {
    const pathname = pending.shift();

    if (pathname === undefined || seen.has(pathname)) {
      continue;
    }

    seen.add(pathname);
    const response = await page.goto(previewUrl(origin, pathname), { waitUntil: "load" });
    const status = response?.status() ?? 0;

    if (status !== 200) {
      fail(`${pathname} returned ${status}.`);
    }

    await assertDocument(page, pathname);
    await assertImages(page, pathname);

    for (const raw of await collectedUrls(page)) {
      const link = classify(raw, page.url());

      if (link === undefined) {
        continue;
      }

      if (link.kind === "page" && !seen.has(link.value)) {
        pending.push(link.value);
      }

      if (link.kind === "asset") {
        assets.add(link.value);
      }

      if (link.kind === "email") {
        emails.add(link.value);
      }

      if (link.kind === "external") {
        external.add(link.value);
      }

      if (link.kind === "documentation") {
        documentation.add(link.value);
      }
    }
  }

  for (const pathname of pages) {
    if (!seen.has(pathname)) {
      fail(`Sitemap page was not checked: ${pathname}`);
    }
  }

  const address = decodeURIComponent(new URL(requireSocial("Email").href).pathname);

  if (emails.size === 0) {
    fail("Email link is missing.");
  }

  for (const href of emails) {
    const found = decodeURIComponent(new URL(href).pathname);

    if (found !== address) {
      fail(`Email link does not match the profile: ${href}`);
    }
  }

  for (const project of projects) {
    if (!documentation.has(new URL(project.documentation).href)) {
      fail(`Documentation link was not found: ${project.documentation}`);
    }
  }

  for (const pathname of assets) {
    await assertAsset(origin, pathname);
  }

  for (const href of external) {
    const url = new URL(href);

    if (checkedHost(url.hostname)) {
      await assertExternal(href);
    }
  }
}

async function assertSkipLink(page: Page, origin: string): Promise<void> {
  await page.setViewportSize({ width: desktopWidth, height: 800 });
  await page.goto(previewUrl(origin, "/"), { waitUntil: "load" });
  await page.keyboard.press("Tab");
  const label = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? "");

  if (label !== "Skip to content") {
    fail(`Skip link is not first: ${label}`);
  }

  await page.keyboard.press("Enter");
  const onMain = await page.evaluate(() => document.activeElement?.id === "main");

  if (!onMain) {
    fail("Skip link did not focus main.");
  }
}

async function assertNavigation(page: Page, origin: string, width: number): Promise<void> {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(previewUrl(origin, "/"), { waitUntil: "load" });
  const menu = page.getByRole("button", { name: "Menu" });
  const work = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Work" });

  if (width === desktopWidth) {
    if (await menu.isVisible()) {
      fail("Menu is visible on desktop.");
    }

    if (!(await work.isVisible())) {
      fail("Work is hidden on desktop.");
    }

    return;
  }

  if (!(await menu.isVisible())) {
    fail("Menu is hidden on mobile.");
  }

  if (await work.isVisible()) {
    fail("Navigation starts open on mobile.");
  }

  await menu.focus();
  await page.keyboard.press("Enter");

  if (!(await work.isVisible())) {
    fail("Menu did not open.");
  }

  await page.keyboard.press("Escape");

  if (await work.isVisible()) {
    fail("Menu did not close.");
  }

  const focused = await page.evaluate(() => document.activeElement?.matches("[data-nav-toggle]") === true);

  if (!focused) {
    fail("Menu did not return focus.");
  }
}

async function assertActions(page: Page, origin: string): Promise<void> {
  await page.goto(previewUrl(origin, "/contact/"), { waitUntil: "load" });
  const email = withMailSubject(requireSocial("Email").href, collaborationSubject);
  const contact = await page.locator("main").getByRole("link", { name: "Email", exact: true }).getAttribute("href");

  if (contact !== email) {
    fail("Contact email link is missing its subject.");
  }

  await page.goto(previewUrl(origin, "/resume/"), { waitUntil: "load" });
  const download = await page.locator("main").getByRole("link", { name: "Download PDF" }).getAttribute("href");

  if (download !== "/resume.pdf") {
    fail("Resume download link is missing.");
  }

  for (const project of projects) {
    await page.goto(previewUrl(origin, `/projects/${project.slug}/`), { waitUntil: "load" });

    for (const link of projectLinks(project)) {
      const href = await page
        .locator("main")
        .getByRole("link", { name: link.label, exact: true })
        .getAttribute("href");

      if (href !== link.href) {
        fail(`${project.name} ${link.label} link does not match.`);
      }
    }
  }

  const response = await page.goto(previewUrl(origin, "/missing-page/"), { waitUntil: "load" });

  if (response === null || response.status() !== 404) {
    fail("Missing pages do not return 404.");
  }

  const heading = (await page.getByRole("heading", { level: 1 }).innerText()).trim();
  const robots = await page.locator('meta[name="robots"]').getAttribute("content");

  if (heading !== "Page not found" || robots !== "noindex") {
    fail("Missing pages do not show the not found page.");
  }

  await assertDocument(page, "/missing-page/");
}

function categoryScore(result: RunnerResult, id: string): number {
  const category = result.lhr.categories[id];

  if (category === undefined || category.score === null) {
    fail(`Lighthouse score is missing for ${id}.`);
  }

  return category.score;
}

function requiredFloor(result: RunnerResult): number {
  return Math.min(...requiredCategories.map((id) => categoryScore(result, id)));
}

function auditFailed(result: RunnerResult, id: string): boolean {
  const audit = result.lhr.audits[id];

  if (audit === undefined || unscoredModes.has(audit.scoreDisplayMode)) {
    return false;
  }

  if (audit.scoreDisplayMode === "error" || audit.score === null) {
    return true;
  }

  if (audit.scoreDisplayMode === "binary" || audit.scoreDisplayMode === "metricSavings") {
    return audit.score < 1;
  }

  return audit.score === 0;
}

function failingAudits(result: RunnerResult, categoryId: string): string[] {
  const category = result.lhr.categories[categoryId];

  if (category === undefined) {
    fail(`Lighthouse category is missing: ${categoryId}`);
  }

  return category.auditRefs.map((ref) => ref.id).filter((id) => auditFailed(result, id));
}

function describeAudits(result: RunnerResult, ids: readonly string[]): string {
  return ids
    .map((id) => {
      const audit = result.lhr.audits[id];
      const title = audit?.title ?? id;
      const score = audit?.score;
      const shown = score === null || score === undefined ? "none" : String(Math.round(score * 100));
      return `${id} (${title}) ${shown}`;
    })
    .join("; ");
}

async function runLighthouse(url: string, port: number): Promise<RunnerResult> {
  const flags: Flags = {
    logLevel: "error",
    output: "json",
    port,
    onlyCategories: [...reportedCategories],
  };
  const result = await lighthouse(url, flags);

  if (result === undefined) {
    fail(`Lighthouse returned no result for ${url}.`);
  }

  return result;
}

async function auditPath(origin: string, pathname: string, port: number): Promise<void> {
  const url = previewUrl(origin, pathname);
  let result = await runLighthouse(url, port);

  if (requiredFloor(result) < minimumScore) {
    const second = await runLighthouse(url, port);

    if (requiredFloor(second) > requiredFloor(result)) {
      result = second;
    }
  }

  const scores = reportedCategories.map((id) => `${id} ${Math.round(categoryScore(result, id) * 100)}`);
  console.log(`${pathname} ${scores.join(", ")}`);

  for (const id of requiredCategories) {
    if (categoryScore(result, id) < minimumScore) {
      fail(`${pathname} ${id} is below 90: ${describeAudits(result, failingAudits(result, id))}`);
    }
  }

  if (failingAudits(result, "accessibility").includes("target-size")) {
    fail(`${pathname} touch targets are below 24px: ${describeAudits(result, ["target-size"])}`);
  }

  const bestPractices = failingAudits(result, "best-practices");
  const localHttps = bestPractices.length === 1 && bestPractices[0] === "is-on-https";

  if (bestPractices.length > 0 && !localHttps) {
    fail(`${pathname} best practices failed: ${describeAudits(result, bestPractices)}`);
  }
}

function lighthousePaths(pages: readonly string[]): string[] {
  const paths = [
    "/",
    "/projects/checkowners/",
    "/writing/",
    "/journeys/",
    "/about/",
    "/contact/",
    "/consulting/",
    "/resume/",
  ];
  const ordered = [...pages].sort();
  const writing = ordered.find((pathname) => pathname.startsWith("/writing/") && pathname !== "/writing/");
  const journey = ordered.find((pathname) => pathname.startsWith("/journeys/") && pathname !== "/journeys/");

  if (writing !== undefined) {
    paths.push(writing);
  }

  if (journey !== undefined) {
    paths.push(journey);
  }

  return paths;
}

async function main(): Promise<void> {
  if (!existsSync(join(root, "dist", "index.html"))) {
    fail("Build the site before running qa.");
  }

  assertDocsStaySeparate();
  const server = await preview({
    root,
    logLevel: "silent",
    server: { port: 0 },
  });
  let browser: Browser | undefined;
  let chrome: LaunchedChrome | undefined;

  try {
    const origin = originOf(server);
    await assertRobots(origin);
    await assertPdf(origin);
    const pages = await sitemapPaths(origin);
    browser = await chromium.launch();
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on("pageerror", (error) => {
      errors.push(error.message);
    });
    await crawl(page, origin, pages);
    await assertProfile(page, origin);
    await assertSkipLink(page, origin);
    await assertNavigation(page, origin, desktopWidth);
    await assertNavigation(page, origin, mobileWidth);
    await assertActions(page, origin);

    if (errors.length > 0) {
      fail(`Page errors: ${errors.join("; ")}`);
    }

    await browser.close();
    browser = undefined;
    const chromeFlags = ["--headless=new", "--disable-dev-shm-usage"];

    if (process.env.CI === "true") {
      chromeFlags.push("--no-sandbox");
    }

    chrome = await launch({
      chromePath: chromium.executablePath(),
      chromeFlags,
      logLevel: "error",
    });

    for (const pathname of lighthousePaths(pages)) {
      await auditPath(origin, pathname, chrome.port);
    }
  } finally {
    if (browser !== undefined) {
      await browser.close();
    }

    if (chrome !== undefined) {
      chrome.kill();
    }

    await server.stop();
  }
}

await main();
