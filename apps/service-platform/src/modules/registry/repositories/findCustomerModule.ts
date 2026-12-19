import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { ICustomerModuleId } from "../interfaces/ICustomerModuleId.ts";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * Finds a customer module of the transaction's tenant.
 */
export async function findCustomerModule(
  transaction: ITenantTransaction,
  input: ICustomerModuleId,
): Promise<ICustomerModule | undefined> {
  const [customerModule] = await transaction.database
    .select()
    .from(registryCustomerModule)
    .where(
      and(
        eq(registryCustomerModule.tenantId, transaction.tenantId),
        eq(registryCustomerModule.id, input.customerModuleId),
      ),
    )
    .limit(1);
  return customerModule;
}
