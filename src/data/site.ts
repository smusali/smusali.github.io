/** Public site identity. The hostname in public/CNAME must match url. */
export interface Site {
  name: string;
  description: string;
  url: string;
}

export const site: Site = {
  name: "Samir Musali",
  description: "Personal site of Samir Musali.",
  url: "https://smusali.dev",
};

export function requireSite(siteUrl: URL | undefined): URL {
  if (siteUrl === undefined) {
    throw new Error("The site URL is not configured.");
  }

  return siteUrl;
}
