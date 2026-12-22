import type { ISecretRow } from "../interfaces/ISecretRow.ts";
import type { ISourceEntryResource } from "../interfaces/ISourceEntryResource.ts";
import { joinPath } from "./joinPath.ts";

/**
 * An entry of a secret source as a row.
 *
 * @param entry The entry.
 * @param path The path of the open folder.
 * @param sourceName The name of the source.
 * @returns The row.
 */
export function sourceEntryRowOf(
  { id, attributes }: ISourceEntryResource,
  path: string,
  sourceName: string | undefined,
): ISecretRow {
  const name = attributes.name ?? id;
  const kind = attributes.kind ?? "secret";
  const target = kind === "folder" ? joinPath(path, name) : attributes.reference;
  return {
    id: `${kind}:${id}`,
    kind,
    name,
    path,
    target: attributes.isBindable === false ? undefined : target,
    sourceName,
    updatedAt: attributes.updatedAt,
  };
}
