import { HOST_NAVIGATION_SECTIONS } from "../constants/HOST_NAVIGATION_SECTIONS.ts";
import type { IHostNavigationEntry } from "../interfaces/IHostNavigationEntry.ts";
import type { IHostNavigationSectionEntries } from "../interfaces/IHostNavigationSectionEntries.ts";

/**
 * Entries by section, in the order of `HOST_NAVIGATION_SECTIONS`, leaving
 * out empty sections; entries without a section come last.
 *
 * @param entries Entries of `hostNavigationOf`.
 * @returns The sections with their entries.
 */
export function sectionsOf(entries: readonly IHostNavigationEntry[]): IHostNavigationSectionEntries[] {
  return [...HOST_NAVIGATION_SECTIONS, undefined]
    .map((section) => ({ section, entries: entries.filter((entry) => entry.section === section) }))
    .filter((group) => group.entries.length > 0);
}
