import { type HostPageGroup, type HostPageNavigation, hostPages } from "./hostPages.tsx";

/**
 * The sidebar entries of the host's pages in a group whose permission the
 * user holds (or that need none), in the order of `hostPages`.
 * @param group The sidebar group.
 * @param permissions The user's tenant-wide permissions.
 * @returns The entries to show.
 */
export function hostNavigationOf(group: HostPageGroup, permissions: readonly string[]): HostPageNavigation[] {
  return hostPages
    .flatMap((page) => (page.navigation === undefined ? [] : [page.navigation]))
    .filter(
      (entry) =>
        entry.group === group && (entry.permission === undefined || permissions.includes(entry.permission)),
    );
}
