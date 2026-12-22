import { SECRET_PAGE_SIZE } from "../constants/SECRET_PAGE_SIZE.ts";
import type { IReadSecretFoldersArgs } from "../interfaces/IReadSecretFoldersArgs.ts";
import type { ISecretFolderResource } from "../interfaces/ISecretFolderResource.ts";
import { nextCursorOf } from "./nextCursorOf.ts";

/**
 * Reads folders of the secret store, every page of them (`GET /secret-folders`).
 *
 * @param args The client, which folders to read and the signal that aborts.
 * @returns The folders, by path; rejects with the error of the platform.
 */
export async function readSecretFolders(
  args: IReadSecretFoldersArgs,
): Promise<readonly ISecretFolderResource[]> {
  const { client, query, signal } = args;
  const { data } = await client.GET("/api/platform/v1/secret-folders", {
    params: { query: { "page[size]": SECRET_PAGE_SIZE, ...query } },
    signal,
  });
  const after = nextCursorOf(data?.links?.next);
  const folders = data?.data ?? [];
  if (after === undefined) return folders;
  return [
    ...folders,
    ...(await readSecretFolders({ client, query: { ...query, "page[after]": after }, signal })),
  ];
}
