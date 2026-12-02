import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { site } from "./src/data/site";
import { resumePdf } from "./src/integrations/resume-pdf";
import { stripImageMetadata } from "./src/integrations/strip-image-metadata";

export default defineConfig({
  site: site.url,
  output: "static",
  integrations: [mdx(), sitemap(), stripImageMetadata(), resumePdf()],
  image: {
    layout: "constrained",
    responsiveStyles: true,
  },
  markdown: {
    shikiConfig: {
      theme: "github-light",
    },
  },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Maven Pro",
      cssVariable: "--font-maven",
      weights: ["400 900"],
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
      fallbacks: ["sans-serif"],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
