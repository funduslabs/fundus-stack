import type { ILookUpSecretArgs } from "../interfaces/ILookUpSecretArgs.ts";
import type { ISecretLookup } from "../interfaces/ISecretLookup.ts";
import { folderPathsTo } from "./folderPathsTo.ts";
import { listSecretsOfSource } from "./listSecretsOfSource.ts";
import { readSecretFolders } from "./readSecretFolders.ts";
import { readSecrets } from "./readSecrets.ts";
import { sourceLabelOf } from "./sourceLabelOf.ts";

/**
 * Looks up what a reference resolves to for the user. Rights inherit down
 * the tree, so whoever may list the folder or one above it would see the
 * secret: for them it is missing, for everyone else there is no access.
 *
 * @param args The client, the reference and the signal that aborts.
 * @returns The status and the source of the secret; rejects with the error of the platform.
 */
export async function lookUpSecret({ client, uri, signal }: ILookUpSecretArgs): Promise<ISecretLookup> {
  const paths = folderPathsTo(uri.folder);
  const folders = await readSecretFolders({ client, query: { "filter[path]": paths.join(",") }, signal });
  if (folders.length === 0) return { status: "noAccess" };
  const nearest = paths.findLast((path) => folders.some((folder) => folder.attributes.path === path));
  const source = sourceLabelOf(folders.find((folder) => folder.attributes.path === nearest));
  const query = { "filter[path]": uri.folder, "filter[name]": uri.name };
  const { secrets, isSourceUnavailable } = await listSecretsOfSource(readSecrets({ client, query, signal }));
  if (isSourceUnavailable) return { status: "sourceUnavailable", ...source };
  const [secret] = secrets;
  if (secret === undefined) return { status: "missing", ...source };
  return { status: "ok", ...source, ...sourceLabelOf(secret) };
}
