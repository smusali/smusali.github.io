/** Published photographs, newest year first. */

import { getCollection, type CollectionEntry } from "astro:content";
import { isPublished } from "@/data/drafts";

export type JourneyEntry = CollectionEntry<"journeys">;

const fullSizeWidth = 2000;

interface PixelSize {
  width: number;
  height: number;
}

function compareJourneys(left: JourneyEntry, right: JourneyEntry): number {
  const leftYear = left.data.year ?? 0;
  const rightYear = right.data.year ?? 0;

  if (leftYear !== rightYear) {
    return rightYear - leftYear;
  }

  return left.data.title.localeCompare(right.data.title);
}

export function placeAndYear(location: string | undefined, year: number | undefined): string | undefined {
  if (location !== undefined && year !== undefined) {
    return `${location}, ${year}`;
  }

  if (location !== undefined) {
    return location;
  }

  if (year !== undefined) {
    return String(year);
  }

  return undefined;
}

export function displaySize(image: PixelSize): PixelSize {
  if (image.width <= 0 || image.height <= 0) {
    throw new Error("Image dimensions are missing.");
  }

  const width = Math.min(image.width, fullSizeWidth);
  const height = Math.round((image.height * width) / image.width);

  if (height <= 0) {
    throw new Error("Image dimensions are missing.");
  }

  return { width, height };
}

export async function publishedJourneys(): Promise<readonly JourneyEntry[]> {
  const entries = await getCollection("journeys", ({ data }) => isPublished(data.draft));

  return entries.toSorted(compareJourneys);
}

export async function featuredJourneys(): Promise<readonly JourneyEntry[]> {
  const entries = await publishedJourneys();

  return entries.filter((entry) => entry.data.featured);
}
