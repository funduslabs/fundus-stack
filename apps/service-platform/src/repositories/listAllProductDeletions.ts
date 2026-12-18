import { withProductDeletionTransaction } from "./withProductDeletionTransaction.ts";
import type { TenantProductDeletion } from "../interfaces/TenantProductDeletion.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/** The disabled products of every tenant whose data waits to be deleted, for the workers. */
export function listAllProductDeletions(): Promise<TenantProductDeletion[]> {
  return withProductDeletionTransaction((database) => database.select().from(registryProductDeletion));
}
