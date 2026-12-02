/** Published essays, newest first. */

import { getCollection, type CollectionEntry } from "astro:content";
import { isPublished } from "@/data/drafts";

export type WritingEntry = CollectionEntry<"writing">;

const publishedDate = new Intl.DateTimeFormat("en", {
  dateStyle: "long",
  timeZone: "UTC",
});

function compareWriting(left: WritingEntry, right: WritingEntry): number {
  const byDate = right.data.published.getTime() - left.data.published.getTime();

  if (byDate !== 0) {
    return byDate;
  }

  return left.id.localeCompare(right.id);
}

export function formatPublished(date: Date): string {
  return publishedDate.format(date);
}

export function publishedDateTime(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function publishedWriting(): Promise<readonly WritingEntry[]> {
  const entries = await getCollection("writing", ({ data }) => isPublished(data.draft));

  return entries.toSorted(compareWriting);
}
