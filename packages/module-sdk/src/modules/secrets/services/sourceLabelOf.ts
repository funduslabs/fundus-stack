import type { ISecretFolderResource } from "../interfaces/ISecretFolderResource.ts";
import type { ISecretResource } from "../interfaces/ISecretResource.ts";

/**
 * The display name of the secret source that backs a folder or secret.
 *
 * @param resource The folder or secret.
 * @returns `{ sourceLabel }` for a `SecretReference` or a picker's entry; empty for the internal store.
 */
export function sourceLabelOf(resource: ISecretFolderResource | ISecretResource | undefined): {
  readonly sourceLabel?: string;
} {
  const name = resource?.attributes.sourceName;
  return name === undefined ? {} : { sourceLabel: name };
}
