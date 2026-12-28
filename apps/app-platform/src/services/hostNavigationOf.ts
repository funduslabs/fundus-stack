import { HOST_NAVIGATION } from "../constants/HOST_NAVIGATION.ts";
import type { IHostNavigationEntry } from "../interfaces/IHostNavigationEntry.ts";
import type { IHostNavigationGroup } from "../interfaces/IHostNavigationGroup.ts";

/**
 * The sidebar entries of the host's pages in a group whose permission the
 * user holds, and one of whose `anyPermission` (or that need none), in the
 * order of `HOST_NAVIGATION`.
 *
 * @param group The sidebar group.
 * @param permissions The user's tenant-wide permissions.
 * @param hasProductSettings Whether a product has settings the user may see; else their page is left out.
 * @returns The entries to show.
 */
export function hostNavigationOf(
  group: IHostNavigationGroup,
  permissions: readonly string[],
  hasProductSettings = false,
): IHostNavigationEntry[] {
  const entries: readonly IHostNavigationEntry[] = HOST_NAVIGATION;
  return entries.filter(
    (entry) =>
      entry.group === group &&
      (entry.children !== "productSettings" || hasProductSettings) &&
      (entry.permission === undefined || permissions.includes(entry.permission)) &&
      (entry.anyPermission === undefined || entry.anyPermission.some((id) => permissions.includes(id))),
  );
}
