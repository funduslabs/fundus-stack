import { withProductDeletionTransaction } from "../shared/database/withProductDeletionTransaction.ts";
import type { DatabaseContext } from "../shared/database/interfaces/DatabaseContext.ts";
import type { TenantProductDeletion } from "../interfaces/TenantProductDeletion.ts";
import { registryProductDeletion } from "../tables/registryProductDeletion.ts";

/** The disabled products of every tenant whose data waits to be deleted, for the workers. */
export function listAllProductDeletions(context: DatabaseContext): Promise<TenantProductDeletion[]> {
  return withProductDeletionTransaction(context, (database) =>
    database.select().from(registryProductDeletion),
  );
}
