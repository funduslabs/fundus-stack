import { formatSecretUri } from "@fundusstack/platform-sdk/secrets";
import { type ISecretEntry } from "@fundusstack/server-sdk/secrets";
import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ISourcePlace } from "../interfaces/ISourcePlace.ts";
import { entryIdOf } from "./entryIdOf.ts";
import { pathInStoreOf } from "./pathInStoreOf.ts";

/**
 * A secret of a source as the resource `secrets`, for a list of one folder.
 *
 * @param place - Where the secret is.
 * @param entry - The secret.
 * @returns The resource; it has no link, because nothing of a source can be read by id.
 */
export function toSourceSecretResource(place: ISourcePlace, entry: ISecretEntry): IJsonApiResource {
  const { folder, entryPath } = place;
  const { name, version, updatedAt } = entry;
  const path = pathInStoreOf(folder.path, entryPath);
  return {
    type: "secrets",
    id: entryIdOf({ origin: folder, entryPath, name, kind: "secret" }),
    attributes: {
      name,
      path,
      reference: formatSecretUri({ folder: path, name }),
      sourceName: folder.sourceName,
      ...(version === undefined ? {} : { version }),
      ...(updatedAt === undefined ? {} : { updatedAt: updatedAt.toISOString() }),
    },
    relationships: { folder: { data: { type: "secret-folders", id: folder.id } } },
  };
}
