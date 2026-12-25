import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILogo } from "../interfaces/ILogo.ts";
import { tenancyLogo } from "../tables/tenancyLogo.ts";

/**
 * The logo of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant.
 * @returns The logo, or `undefined` when it has none.
 */
export async function findLogo(transaction: ITenantTransaction): Promise<ILogo | undefined> {
  const [logo] = await transaction.database
    .select({ image: tenancyLogo.image, background: tenancyLogo.background })
    .from(tenancyLogo)
    .where(eq(tenancyLogo.tenantId, transaction.tenantId))
    .limit(1);
  return logo;
}
