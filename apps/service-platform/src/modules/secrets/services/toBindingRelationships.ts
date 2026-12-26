import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { INewSecretBinding } from "../interfaces/INewSecretBinding.ts";

/**
 * The SpiceDB relationships of a new binding: its tenant, the folder of the
 * secret and the service account that may resolve it.
 *
 * @param tenantId - The tenant.
 * @param binding - The binding.
 * @returns The relationships to write.
 */
export function toBindingRelationships(tenantId: string, binding: INewSecretBinding): IRelationshipUpdate[] {
  const resource = { type: "secrets/binding", id: binding.id };
  const subjects = {
    tenant: { type: "tenant", id: tenantId },
    folder: { type: "secrets/folder", id: binding.folderId },
    consumer: { type: "service_account", id: binding.consumer },
  } as const;
  return Object.entries(subjects).map(([relation, subject]) => ({
    operation: "touch",
    relationship: { resource, relation, subject },
  }));
}
