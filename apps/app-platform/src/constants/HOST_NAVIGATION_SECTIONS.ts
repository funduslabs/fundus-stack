import type { IHostNavigationSection } from "../interfaces/IHostNavigationSection.ts";

/** The sections of the organization's pages, in the order the sidebar shows them. */
export const HOST_NAVIGATION_SECTIONS = [
  "directory",
  "access",
  "integrations",
  "settings",
] as const satisfies readonly IHostNavigationSection[];
