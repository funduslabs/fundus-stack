import type { ISecretResource } from "../interfaces/ISecretResource.ts";
import type { ISecretRow } from "../interfaces/ISecretRow.ts";

/**
 * A secret of the internal store as a row.
 *
 * @param secret The secret.
 * @returns The row.
 */
export function secretRowOf({ id, attributes }: ISecretResource): ISecretRow {
  return {
    id: `secret:${id}`,
    kind: "secret",
    name: attributes.name ?? id,
    path: attributes.path ?? "/",
    target: attributes.reference,
    sourceName: attributes.sourceName,
    updatedAt: attributes.updatedAt,
  };
}
