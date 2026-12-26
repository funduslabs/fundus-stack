import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import { PRINCIPAL_RESOURCE_TYPES } from "../constants/PRINCIPAL_RESOURCE_TYPES.ts";
import type { IListedGrant } from "../interfaces/IListedGrant.ts";

/**
 * The JSON:API resource of a right given on a folder.
 *
 * @param grant - The grant with the path of its folder.
 * @returns The resource.
 */
export function toSecretFolderGrantResource(grant: IListedGrant): IJsonApiResource {
  return {
    type: "secret-folder-grants",
    id: grant.id,
    attributes: {
      right: grant.right,
      shouldIncludeSubteams: grant.shouldIncludeSubteams,
      path: grant.folderPath,
      createdAt: grant.createdAt.toISOString(),
    },
    relationships: {
      folder: { data: { type: "secret-folders", id: grant.folderId } },
      principal: { data: { type: PRINCIPAL_RESOURCE_TYPES[grant.subjectType], id: grant.subjectId } },
    },
    links: { self: `/api/platform/v1/secret-folders/${grant.folderId}/secret-folder-grants/${grant.id}` },
  };
}
