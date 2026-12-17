import {
  HOST_PAGE_SECTIONS,
  type HostPageGroup,
  type HostPageNavigation,
  type HostPageSection,
  hostPages,
} from "./hostPages.tsx";

/**
 * The sidebar entries of the host's pages in a group whose permission the
 * user holds, and one of whose `anyPermission` (or that need none), in the
 * order of `hostPages`.
 * @param group The sidebar group.
 * @param permissions The user's tenant-wide permissions.
 * @returns The entries to show.
 */
export function hostNavigationOf(group: HostPageGroup, permissions: readonly string[]): HostPageNavigation[] {
  return hostPages
    .flatMap((page) => (page.navigation === undefined ? [] : [page.navigation]))
    .filter(
      (entry) =>
        entry.group === group &&
        (entry.permission === undefined || permissions.includes(entry.permission)) &&
        (entry.anyPermission === undefined || entry.anyPermission.some((id) => permissions.includes(id))),
    );
}

/**
 * Entries by section, in the order of `HOST_PAGE_SECTIONS`, leaving out
 * empty sections; entries without a section come last.
 * @param entries Entries of `hostNavigationOf`.
 * @returns The sections with their entries.
 */
export function sectionsOf(
  entries: readonly HostPageNavigation[],
): { section: HostPageSection | undefined; entries: HostPageNavigation[] }[] {
  return [...HOST_PAGE_SECTIONS, undefined]
    .map((section) => ({ section, entries: entries.filter((entry) => entry.section === section) }))
    .filter((group) => group.entries.length > 0);
}
