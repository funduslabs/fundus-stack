import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import { registryGatewayRoute } from "../tables/registryGatewayRoute.ts";

/**
 * Deletes every gateway route a service registered in the transaction's tenant.
 */
export async function deleteGatewayRoutesOfService(
  transaction: TenantTransaction,
  input: { readonly service: string },
): Promise<void> {
  await transaction.database
    .delete(registryGatewayRoute)
    .where(
      and(
        eq(registryGatewayRoute.tenantId, transaction.tenantId),
        eq(registryGatewayRoute.service, input.service),
      ),
    );
}
