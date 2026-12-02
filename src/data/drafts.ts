/** Keeps drafts visible during development and out of production. */

export function isPublished(draft: boolean): boolean {
  if (import.meta.env.PROD) {
    return draft === false;
  }

  return true;
}
