import type { ISecretFolderResource } from "../interfaces/ISecretFolderResource.ts";
import type { ISecretResource } from "../interfaces/ISecretResource.ts";

/**
 * The display name of the secret source that backs a folder or secret, its
 * attribute `sourceName`, which the internal store does not have. The
 * generated types do not name it until the platform has secret sources.
 *
 * @param resource The folder or secret.
 * @returns `{ sourceLabel }` for a `SecretReference` or a picker's entry; empty for the internal store.
 */
export function sourceLabelOf(resource: ISecretFolderResource | ISecretResource | undefined): {
  readonly sourceLabel?: string;
} {
  if (resource === undefined) return {};
  const name: unknown = Reflect.get(resource.attributes, "sourceName");
  return typeof name === "string" && name !== "" ? { sourceLabel: name } : {};
}
