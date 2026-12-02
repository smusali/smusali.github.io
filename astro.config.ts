import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { site } from "./src/data/site";
import { resumePdf } from "./src/integrations/resume-pdf";
import { stripImageMetadata } from "./src/integrations/strip-image-metadata";

export default defineConfig({
  site: site.url,
  output: "static",
  integrations: [mdx(), stripImageMetadata(), resumePdf()],
  image: {
    layout: "constrained",
    responsiveStyles: true,
  },
  markdown: {
    shikiConfig: {
      theme: "github-light",
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
