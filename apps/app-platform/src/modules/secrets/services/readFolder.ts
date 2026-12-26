import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IFolderDetail } from "../interfaces/IFolderDetail.ts";
import type { ISecretsClient } from "../interfaces/ISecretsClient.ts";

/**
 * Reads a folder and the user's rights on it (`GET /secret-folders/{id}`), for a `queryFn`.
 *
 * @param client The client of the platform API.
 * @param id The id of the folder.
 * @param signal Aborts the request.
 * @returns The folder; rejects with the error of the platform.
 */
export async function readFolder(
  client: ISecretsClient,
  id: string,
  signal: AbortSignal,
): Promise<IFolderDetail> {
  const { data, response } = await client.GET("/api/platform/v1/secret-folders/{id}", {
    params: { path: { id } },
    signal,
  });
  if (data === undefined) throw new FundusError("not_found", id);
  return { folder: data.data, rights: data.meta.rights, etag: response.headers.get("etag") ?? "" };
}
