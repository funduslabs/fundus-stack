import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";

/**
 * The cursor of the page after the last one; none when the platform gives
 * none or repeats the cursor of an earlier page, which would loop.
 *
 * @param lastPage The page read last.
 * @param pages Every page read so far, the last one included.
 * @returns The cursor, or `undefined` for none.
 */
export function nextPageParam<TItem>(
  lastPage: IPlatformPage<TItem>,
  pages: readonly IPlatformPage<TItem>[],
): string | undefined {
  const { after } = lastPage;
  return after === undefined || pages.slice(0, -1).some((page) => page.after === after) ? undefined : after;
}
