import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../constants/JSON_API.ts";
import type { IListTotalDocument } from "../interfaces/IListTotalDocument.ts";

/**
 * How many resources a list of the platform holds: its `meta.page.total`,
 * or the resources of the page when no other follows.
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the list with its filters.
 * @param signal Aborts the read.
 * @returns The number, `null` when the platform did not count that many.
 */
export async function readListTotal(
  fetch: PlatformFetch,
  path: string,
  signal: AbortSignal,
): Promise<number | null> {
  const response = await fetch(path, { headers: { accept: JSON_API }, signal });
  const list: IListTotalDocument = await response.json();
  const isWhole = (list.links?.next ?? null) === null;
  return list.meta?.page?.total ?? (isWhole ? list.data.length : null);
}
