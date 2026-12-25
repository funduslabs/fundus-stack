import { useDatabase } from "../clients/useDatabase.ts";
import type { ITenantProductDeletion } from "../interfaces/ITenantProductDeletion.ts";
import { readProductDeletions } from "./readProductDeletions.ts";

/**
 * The disabled products of every tenant whose data waits to be deleted, for the workers.
 *
 * @returns The pending deletions of all tenants, each with its tenant.
 */
export function listAllProductDeletions(): Promise<ITenantProductDeletion[]> {
  return useDatabase().transaction(readProductDeletions);
}
