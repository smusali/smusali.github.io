import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { preview, type AstroIntegration } from "astro";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { TextItem, TextMarkedContent } from "pdfjs-dist/types/src/display/api";
import { chromium, type Browser } from "playwright";
import { profile, resumeSections } from "../data/profile";

const require = createRequire(import.meta.url);

/** Keep these margins equal to the @page rule in src/styles/resume.css. */
const resumeMargin = {
  top: "0.7in",
  right: "0.7in",
  bottom: "0.85in",
  left: "0.7in",
} as const;

const resumeFooter = `${profile.name} Resume`;

const markers: readonly string[] = [
  profile.name,
  resumeSections.summary,
  resumeSections.experience,
  resumeSections.projects,
  resumeSections.education,
  resumeSections.skills,
  resumeSections.languages,
];

function requirePreviewPort(port: number): number {
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("The preview server did not report a port.");
  }

  return port;
}

function resumeUrl(server: Awaited<ReturnType<typeof preview>>): string {
  const port = requirePreviewPort(server.port);
  const local = server.urls?.local[0];
  const origin = local === undefined ? `http://127.0.0.1:${port}` : local.replace(/\/$/, "");

  return `${origin}/resume/`;
}

function assertResumeOrder(text: string): void {
  let previous = -1;

  for (const marker of markers) {
    const index = text.indexOf(marker);

    if (index === -1 || index <= previous) {
      throw new Error(`Resume PDF text is missing or out of order: ${marker}`);
    }

    previous = index;
  }
}

function assertResumeFooter(text: string): void {
  if (!text.includes(resumeFooter)) {
    throw new Error("Resume PDF is missing its footer.");
  }
}

function isTextItem(item: TextItem | TextMarkedContent): item is TextItem {
  return "str" in item;
}

async function readResumeText(filePath: string): Promise<string> {
  const workerPath = require.resolve("pdfjs-dist/legacy/build/pdf.worker.mjs");
  GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;

  const bytes = new Uint8Array(await readFile(filePath));
  const task = getDocument({ data: bytes });
  const document = await task.promise;
  const parts: string[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();

      for (const item of content.items) {
        if (isTextItem(item)) {
          parts.push(item.str);
        }
      }
    }
  } finally {
    await task.destroy();
  }

  return parts.join(" ");
}

export function resumePdf(): AstroIntegration {
  return {
    name: "resume-pdf",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(new URL("../..", import.meta.url));
        const server = await preview({
          root,
          logLevel: "silent",
          server: { port: 0 },
        });
        let browser: Browser | undefined;

        try {
          browser = await chromium.launch();
          const page = await browser.newPage();
          await page.goto(resumeUrl(server), { waitUntil: "networkidle" });
          await page.evaluate(async () => {
            await document.fonts.ready;
          });

          const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);

          if (!family.toLowerCase().includes("maven pro")) {
            throw new Error("Resume is not using Maven Pro.");
          }

          const output = fileURLToPath(new URL("resume.pdf", dir));
          await page.pdf({
            path: output,
            format: "Letter",
            margin: resumeMargin,
            preferCSSPageSize: true,
            printBackground: false,
            tagged: true,
            displayHeaderFooter: false,
          });

          const text = await readResumeText(output);
          assertResumeOrder(text);
          assertResumeFooter(text);
          logger.info("Wrote resume.pdf");
        } finally {
          if (browser !== undefined) {
            await browser.close();
          }

          await server.stop();
        }
      },
    },
  };
}
