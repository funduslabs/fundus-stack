import type { IHostNavigationEntry } from "./IHostNavigationEntry.ts";
import type { IHostNavigationSection } from "./IHostNavigationSection.ts";

/** The sidebar entries of one section of the organization's pages (`sectionsOf`). */
export interface IHostNavigationSectionEntries {
  /** The section; none for the entries without a section. */
  readonly section: IHostNavigationSection | undefined;
  /** Its entries, in the order of `HOST_NAVIGATION`. */
  readonly entries: readonly IHostNavigationEntry[];
}
