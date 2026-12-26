import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";

/**
 * The SpiceDB relationships of a new folder: its tenant, its parent and
 * everybody who is a person (`secrets/folder#person`).
 *
 * @param folder - The folder.
 * @returns The relationships to write.
 */
export function toNewFolderRelationships(folder: ISecretFolder): IRelationshipUpdate[] {
  const resource = { type: "secrets/folder", id: folder.id };
  const { parentId } = folder;
  return [
    {
      operation: "touch",
      relationship: { resource, relation: "tenant", subject: { type: "tenant", id: folder.tenantId } },
    },
    {
      operation: "touch",
      relationship: { resource, relation: "person", subject: { type: "user", id: "*" } },
    },
    ...(parentId === null
      ? []
      : [
          {
            operation: "touch" as const,
            relationship: { resource, relation: "parent", subject: { type: "secrets/folder", id: parentId } },
          },
        ]),
  ];
}
