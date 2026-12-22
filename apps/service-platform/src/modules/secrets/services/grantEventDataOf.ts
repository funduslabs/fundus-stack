import type { ISecretFolderGrant } from "../interfaces/ISecretFolderGrant.ts";

/**
 * What the events about a right on a folder say.
 *
 * @param grant - The grant.
 * @returns The data of the event.
 */
export function grantEventDataOf(grant: ISecretFolderGrant): Record<string, unknown> {
  return {
    secretFolderId: grant.folderId,
    secretFolderGrantId: grant.id,
    right: grant.right,
    subjectType: grant.subjectType,
    subjectId: grant.subjectId,
    ...(grant.subjectType === "team" ? { shouldIncludeSubteams: grant.shouldIncludeSubteams } : {}),
  };
}
