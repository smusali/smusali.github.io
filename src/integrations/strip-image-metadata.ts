/** Drops EXIF, IPTC, and XMP from published rasters that still carry them. */

import { readdir, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import sharp, { type Metadata } from "sharp";

const rasterExtensions: ReadonlySet<string> = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".tif",
  ".tiff",
]);

function hasPrivateMetadata(metadata: Metadata): boolean {
  return metadata.exif !== undefined || metadata.iptc !== undefined || metadata.xmp !== undefined;
}

async function rasterFiles(root: string): Promise<readonly string[]> {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }

    if (!rasterExtensions.has(extname(entry.name).toLowerCase())) {
      continue;
    }

    files.push(join(entry.parentPath, entry.name));
  }

  return files;
}

async function stripFile(file: string): Promise<boolean> {
  const metadata = await sharp(file, { failOn: "none" }).metadata();

  if (!hasPrivateMetadata(metadata)) {
    return false;
  }

  const output = await sharp(file, { failOn: "none" }).rotate().toBuffer();
  const cleaned = await sharp(output).metadata();

  if (hasPrivateMetadata(cleaned)) {
    throw new Error(`Private image metadata remains in ${file}.`);
  }

  await writeFile(file, output);
  return true;
}

export function stripImageMetadata(): AstroIntegration {
  return {
    name: "strip-image-metadata",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const files = await rasterFiles(fileURLToPath(dir));
        let stripped = 0;

        for (const file of files) {
          if (await stripFile(file)) {
            stripped += 1;
          }
        }

        if (stripped > 0) {
          const label = stripped === 1 ? "image" : "images";
          logger.info(`Stripped private metadata from ${stripped} ${label}.`);
        }
      },
    },
  };
}
