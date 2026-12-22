import type { IReadSecretsByUriArgs } from "../interfaces/IReadSecretsByUriArgs.ts";
import type { ISecretResource } from "../interfaces/ISecretResource.ts";
import { listSecretsOfSource } from "./listSecretsOfSource.ts";
import { readSecrets } from "./readSecrets.ts";

/**
 * Reads the secrets of some references that the user may use, one request
 * per folder, because the platform asks a secret source for one path at a
 * time. Those of a source that does not answer are left out.
 *
 * @param args The client, the references and the signal that aborts.
 * @returns The secrets the platform found; rejects with its error.
 */
export async function readSecretsByUri(args: IReadSecretsByUriArgs): Promise<readonly ISecretResource[]> {
  const { client, uris, signal } = args;
  const folders = [...new Set(uris.map((uri) => uri.folder))];
  const lists = await Promise.all(
    folders.map((folder) => {
      const names = uris.filter((uri) => uri.folder === folder).map((uri) => uri.name);
      const query = {
        "filter[path]": folder,
        "filter[name]": names.join(","),
        "filter[right]": "use",
      } as const;
      return listSecretsOfSource(readSecrets({ client, query, signal }));
    }),
  );
  return lists.flatMap((list) => list.secrets);
}
