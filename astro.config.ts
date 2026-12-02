import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { resumePdf } from "./src/integrations/resume-pdf";
import { site } from "./src/data/site";

export default defineConfig({
  site: site.url,
  output: "static",
  integrations: [resumePdf()],
  vite: {
    plugins: [tailwindcss()],
  },
});
