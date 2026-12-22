import { formatSecretUri, type ISecretEntry } from "@fundusstack/secrets";
import type { IJsonApiResource } from "@fundusstack/server";
import type { ISourcePlace } from "../interfaces/ISourcePlace.ts";
import { entryIdOf } from "./entryIdOf.ts";
import { isEntryBindable } from "./isEntryBindable.ts";
import { pathInStoreOf } from "./pathInStoreOf.ts";

/**
 * The JSON:API resource of an entry of a source.
 *
 * @param place - Where the entry is.
 * @param entry - The entry.
 * @returns The resource; it has no link, because nothing of a source can be read by id.
 */
export function toSecretEntryResource(place: ISourcePlace, entry: ISecretEntry): IJsonApiResource {
  const { folder, entryPath } = place;
  const { kind, name, version, updatedAt } = entry;
  const isBindable = isEntryBindable(entry);
  return {
    type: "secret-entries",
    id: entryIdOf({ folder, entryPath, name, kind }),
    attributes: {
      kind,
      name,
      path: entryPath,
      isBindable,
      ...(kind === "secret" && isBindable
        ? { reference: formatSecretUri({ folder: pathInStoreOf(folder.path, entryPath), name }) }
        : {}),
      ...(version === undefined ? {} : { version }),
      ...(updatedAt === undefined ? {} : { updatedAt: updatedAt.toISOString() }),
    },
  };
}
