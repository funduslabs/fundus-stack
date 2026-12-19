import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerService } from "../../../interfaces/ICustomerService.ts";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * Writes what a reading of its manifest gave to a customer service of the
 * transaction's tenant and ends the worker's lease; `updated_at` stays, as
 * the registration did not change.
 *
 * @param transaction - The transaction of the tenant that owns the service.
 * @param input - The id of the customer service and the manifest columns to set.
 */
export async function updateManifestColumns(
  transaction: ITenantTransaction,
  input: {
    readonly customerServiceId: string;
    readonly changes: Partial<
      Pick<
        ICustomerService,
        "manifest" | "manifestState" | "manifestReason" | "manifestFetchedAt" | "manifestCheckedAt"
      >
    >;
  },
): Promise<void> {
  await transaction.database
    .update(registryCustomerService)
    .set({ ...input.changes, manifestLockedUntil: null })
    .where(
      and(
        eq(registryCustomerService.tenantId, transaction.tenantId),
        eq(registryCustomerService.id, input.customerServiceId),
      ),
    );
}
