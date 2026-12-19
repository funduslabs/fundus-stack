import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { registryGatewayRoute } from "../tables/registryGatewayRoute.ts";

/**
 * Deletes every gateway route a service registered in the transaction's tenant.
 */
export async function deleteGatewayRoutesOfService(
  transaction: ITenantTransaction,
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
