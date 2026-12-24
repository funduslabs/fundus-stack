import { eq, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { databaseClock } from "../../../repositories/databaseClock.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";
import { HAND_OVER_DELAY_SECONDS } from "../../../constants/HAND_OVER_DELAY_SECONDS.ts";

/**
 * Whether the filling of the transaction's tenant ended long enough ago to
 * hand it over (`HAND_OVER_DELAY_SECONDS`), on the clock of the database,
 * which also set `closed_at`.
 *
 * @param transaction - The transaction of the tenant.
 * @returns Whether it did; `false` for a tenant whose filling never ended.
 */
export async function isHandOverDue(transaction: ITenantTransaction): Promise<boolean> {
  const { closedAt } = tenancyTenant;
  const [row] = await transaction.database
    .select({
      isDue: sql<boolean>`coalesce(${closedAt} + make_interval(secs => ${HAND_OVER_DELAY_SECONDS}) <= ${databaseClock()}, false)`,
    })
    .from(tenancyTenant)
    .where(eq(tenancyTenant.id, transaction.tenantId))
    .limit(1);
  return row?.isDue === true;
}
