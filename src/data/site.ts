/** Public site identity. url comes from siteOrigin, and public/CNAME must match its hostname. */

import { profile, type SocialLink } from "@/data/profile";

export type { SocialLink };

export type OpenGraphType = "website" | "article";

export interface Site {
  name: string;
  role: string;
  description: string;
  url: string;
  social: readonly SocialLink[];
}

export const site: Site = {
  name: profile.name,
  role: profile.role,
  description: profile.description,
  url: profile.url,
  social: profile.social,
};

export function requireSite(siteUrl: URL | undefined): URL {
  if (siteUrl === undefined) {
    throw new Error("The site URL is not configured.");
  }

  return siteUrl;
}

export function pageTitle(title: string): string {
  if (title === site.name) {
    return site.name;
  }

  return `${title} · ${site.name}`;
}

export function withMailSubject(href: string, subject: string): string {
  if (!href.startsWith("mailto:")) {
    throw new Error("Email link is missing.");
  }

  const url = new URL(href);
  url.searchParams.set("subject", subject);
  return url.href;
}

export function formatLink(href: string): string {
  if (href.startsWith("mailto:")) {
    return href.slice("mailto:".length);
  }

  if (href.startsWith("https://")) {
    return href.slice("https://".length);
  }

  return href;
}
