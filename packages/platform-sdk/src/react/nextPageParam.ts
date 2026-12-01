import type { PlatformPage } from "../interfaces/PlatformPage.ts";

/**
 * The cursor of the page after the last one; none when the platform
 * gives none or repeats a cursor already read, which would loop.
 */
export function nextPageParam<TItem>(
  lastPage: PlatformPage<TItem>,
  _pages: unknown,
  _lastPageParam: unknown,
  pageParams: readonly (string | undefined)[],
): string | undefined {
  return lastPage.after === undefined || pageParams.includes(lastPage.after) ? undefined : lastPage.after;
}
