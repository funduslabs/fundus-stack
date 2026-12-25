import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILogo } from "../interfaces/ILogo.ts";
import { tenancyLogo } from "../tables/tenancyLogo.ts";

/**
 * Sets, replaces or removes the logo of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant.
 * @param logo - The logo, or `undefined` to remove it.
 */
export async function saveLogo(transaction: ITenantTransaction, logo: ILogo | undefined): Promise<void> {
  const { database, tenantId } = transaction;
  if (logo === undefined) {
    await database.delete(tenancyLogo).where(eq(tenancyLogo.tenantId, tenantId));
    return;
  }
  const { image, background } = logo;
  await database
    .insert(tenancyLogo)
    .values({ tenantId, image, background })
    .onConflictDoUpdate({ target: [tenancyLogo.tenantId, tenancyLogo.kind], set: { image, background } });
}
