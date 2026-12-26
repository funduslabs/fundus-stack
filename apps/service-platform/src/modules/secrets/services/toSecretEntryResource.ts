import { formatSecretUri } from "@fundusstack/platform-sdk/secrets";
import { type ISecretEntry } from "@fundusstack/server-sdk/secrets";
import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ISourcePlace } from "../interfaces/ISourcePlace.ts";
import { entryAttributesOf } from "./entryAttributesOf.ts";
import { entryIdOf } from "./entryIdOf.ts";
import { isEntryBindable } from "./isEntryBindable.ts";
import { pathInStoreOf } from "./pathInStoreOf.ts";

/**
 * The JSON:API resource of an entry of a folder that a source backs.
 *
 * @param place - Where the entry is.
 * @param entry - The entry.
 * @returns The resource; it has no link, because nothing of a source can be read by id.
 */
export function toSecretEntryResource(place: ISourcePlace, entry: ISecretEntry): IJsonApiResource {
  const { folder, entryPath } = place;
  const { kind, name } = entry;
  const reference = (): string => formatSecretUri({ folder: pathInStoreOf(folder.path, entryPath), name });
  return {
    type: "secret-entries",
    id: entryIdOf({ origin: folder, entryPath, name, kind }),
    attributes: {
      ...entryAttributesOf(entryPath, entry),
      ...(kind === "secret" && isEntryBindable(entry) ? { reference: reference() } : {}),
    },
  };
}
