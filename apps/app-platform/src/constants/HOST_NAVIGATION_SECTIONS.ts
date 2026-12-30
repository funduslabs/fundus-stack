import type { IHostNavigationSection } from "../interfaces/IHostNavigationSection.ts";

/** The sections of the organization's pages, in the order the sidebar shows them. */
export const HOST_NAVIGATION_SECTIONS = [
  "directory",
  "access",
  "secrets",
  "integrations",
  "settings",
  "platform",
] as const satisfies readonly IHostNavigationSection[];
