export interface LinkItem {
  href: string;
  label: string;
}

export const navigation: readonly LinkItem[] = [
  { href: "/projects/", label: "Work" },
  { href: "/writing/", label: "Writing" },
  { href: "/journeys/", label: "Journeys" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

export const primaryAction: LinkItem = {
  href: "/projects/",
  label: "Explore my work",
};

export const secondaryAction: LinkItem = {
  href: "/consulting/",
  label: "Let's collaborate",
};

export function normalizePath(pathname: string): string {
  if (pathname === "/") {
    return "/";
  }

  if (pathname.endsWith("/")) {
    return pathname;
  }

  return `${pathname}/`;
}

export function isCurrentPath(pathname: string, href: string): boolean {
  const current = normalizePath(pathname);
  const target = normalizePath(href);

  if (target === "/") {
    return current === "/";
  }

  return current === target || current.startsWith(target);
}
