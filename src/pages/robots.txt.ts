import type { APIRoute } from "astro";
import { requireSite } from "@/data/site";

function robotsTxt(sitemapURL: URL): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapURL.href}\n`;
}

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL("sitemap-index.xml", requireSite(site));

  return new Response(robotsTxt(sitemapURL), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
