import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { folderNameOf } from "./folderNameOf.ts";

/**
 * The JSON:API resource of a folder.
 *
 * @param folder - The folder.
 * @returns The resource.
 */
export function toSecretFolderResource(folder: ISecretFolder): IJsonApiResource {
  return {
    type: "secret-folders",
    id: folder.id,
    attributes: {
      name: folderNameOf(folder.path),
      path: folder.path,
      ...(folder.sourceName === null ? {} : { sourceName: folder.sourceName, sourcePath: folder.sourcePath }),
      createdAt: folder.createdAt.toISOString(),
      updatedAt: folder.updatedAt.toISOString(),
    },
    relationships: {
      parent: { data: folder.parentId === null ? null : { type: "secret-folders", id: folder.parentId } },
      ...(folder.sourceId === null
        ? {}
        : { source: { data: { type: "secret-sources", id: folder.sourceId } } }),
    },
    links: { self: `/api/platform/v1/secret-folders/${folder.id}` },
  };
}
