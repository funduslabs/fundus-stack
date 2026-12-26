import { FundusError } from "@fundusstack/platform-sdk/core";
import { formatSecretUri, type ISecretUri } from "@fundusstack/platform-sdk/secrets";
import type { ISecretDetail } from "../interfaces/ISecretDetail.ts";
import type { ISecretsClient } from "../interfaces/ISecretsClient.ts";
import { entryPathOf } from "./entryPathOf.ts";
import { readFolder } from "./readFolder.ts";

/**
 * Reads the secret a reference names, with the user's rights on it, for a
 * `queryFn`. The platform finds it by path and name in both stores
 * (`GET /secrets`); a secret of a source cannot be read by its id, so its
 * rights are those on the folder the source backs.
 *
 * @param client The client of the platform API.
 * @param uri The reference.
 * @param signal Aborts the requests.
 * @returns The secret; rejects with the error of the platform, `not_found` when there is none.
 */
export async function readSecretDetail(
  client: ISecretsClient,
  uri: ISecretUri,
  signal: AbortSignal,
): Promise<ISecretDetail> {
  const { folder: path, name } = uri;
  const query = { "filter[path]": path, "filter[name]": name };
  const { data } = await client.GET("/api/platform/v1/secrets", { params: { query }, signal });
  const [secret] = data?.data ?? [];
  const reference = formatSecretUri(uri);
  if (secret === undefined) throw new FundusError("not_found", reference);
  const folderId = secret.relationships?.folder?.data?.id ?? "";
  const place = { path, name, reference, folderId };
  if (secret.attributes.sourceName === undefined)
    return { ...place, entryPath: undefined, ...(await readStoredSecret(client, secret.id, signal)) };
  const { folder, rights } = await readFolder(client, folderId, signal);
  const entryPath = entryPathOf(folder.attributes.path ?? path, path);
  return { ...place, secret, entryPath, rights, etag: "" };
}

/** A secret of the internal store by its id, with the user's rights and its `ETag`. */
async function readStoredSecret(
  client: ISecretsClient,
  id: string,
  signal: AbortSignal,
): Promise<Pick<ISecretDetail, "secret" | "rights" | "etag">> {
  const { data, response } = await client.GET("/api/platform/v1/secrets/{id}", {
    params: { path: { id } },
    signal,
  });
  if (data === undefined) throw new FundusError("not_found", id);
  return { secret: data.data, rights: data.meta.rights, etag: response.headers.get("etag") ?? "" };
}
