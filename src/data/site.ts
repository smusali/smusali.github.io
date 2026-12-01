/** Public site identity. The hostname in public/CNAME must match url. */

export interface SocialLink {
  label: "GitHub" | "LinkedIn" | "X" | "Email";
  href: string;
}

export interface Site {
  name: string;
  role: string;
  description: string;
  url: string;
  social: readonly SocialLink[];
}

export const site: Site = {
  name: "Samir Musali",
  role: "Software Engineer & Open-Source Builder",
  description: "I build the infrastructure behind ambitious products.",
  url: "https://smusali.dev",
  social: [
    { label: "GitHub", href: "https://github.com/smusali" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/samirmusali" },
    { label: "X", href: "https://x.com/samirmusali" },
    { label: "Email", href: "mailto:samir.musali@gmail.com" },
  ],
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

export function formatLink(href: string): string {
  if (href.startsWith("mailto:")) {
    return href.slice("mailto:".length);
  }

  if (href.startsWith("https://")) {
    return href.slice("https://".length);
  }

  return href;
}
