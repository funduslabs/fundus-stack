import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import { RIGHT_RELATIONS } from "../constants/RIGHT_RELATIONS.ts";
import type { INewSecretFolderGrant } from "../interfaces/INewSecretFolderGrant.ts";

/**
 * The SpiceDB relationship with which a right takes effect.
 *
 * @param grant - The right, the folder and the principal.
 * @returns The relationship, `secrets/folder:<id>#<relation>@<principal>`.
 */
export function toGrantRelationship(grant: INewSecretFolderGrant): IRelationship {
  const subject = { type: grant.subjectType, id: grant.subjectId };
  const relation = grant.shouldIncludeSubteams === true ? "all_members" : "member";
  return {
    resource: { type: "secrets/folder", id: grant.folderId },
    relation: RIGHT_RELATIONS[grant.right],
    subject: grant.subjectType === "team" ? { ...subject, relation } : subject,
  };
}
