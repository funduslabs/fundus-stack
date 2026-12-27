import type { ISecretEntry } from "@fundusstack/server-sdk/secrets";
import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import { entryAttributesOf } from "./entryAttributesOf.ts";
import { entryIdOf } from "./entryIdOf.ts";

/**
 * The JSON:API resource of an entry of a source that is browsed directly.
 * It has no reference, which only a folder of the store gives it.
 *
 * @param source - The source.
 * @param entryPath - The path in the source.
 * @param entry - The entry.
 * @returns The resource.
 */
export function toSourceEntryResource(
  source: ISecretSource,
  entryPath: string,
  entry: ISecretEntry,
): IJsonApiResource {
  const { kind, name } = entry;
  return {
    type: "secret-entries",
    id: entryIdOf({ origin: source, entryPath, name, kind }),
    attributes: entryAttributesOf(entryPath, entry),
  };
}
