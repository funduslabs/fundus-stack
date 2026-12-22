import { SECRET_PAGE_SIZE } from "../constants/SECRET_PAGE_SIZE.ts";
import type { IReadSourceEntriesArgs } from "../interfaces/IReadSourceEntriesArgs.ts";
import type { ISourceEntryResource } from "../interfaces/ISourceEntryResource.ts";
import { nextCursorOf } from "./nextCursorOf.ts";

/**
 * Reads one level of a secret source, every page of it
 * (`GET /secret-folders/{id}/secret-entries`), as the source answers now.
 *
 * @param args The client, the folder, the path below it and the signal that aborts.
 * @returns The secrets and folders, in the order of the source; rejects with the error of the platform.
 */
export async function readSourceEntries(
  args: IReadSourceEntriesArgs,
): Promise<readonly ISourceEntryResource[]> {
  const { client, folderId, path, after, signal } = args;
  const { data } = await client.GET("/api/platform/v1/secret-folders/{secretFolderId}/secret-entries", {
    params: {
      path: { secretFolderId: folderId },
      query: {
        "filter[path]": path,
        "page[size]": SECRET_PAGE_SIZE,
        ...(after !== undefined && { "page[after]": after }),
      },
    },
    signal,
  });
  const next = nextCursorOf(data?.links?.next);
  const entries = data?.data ?? [];
  if (next === undefined) return entries;
  return [...entries, ...(await readSourceEntries({ ...args, after: next }))];
}
