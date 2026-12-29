import { and, eq } from "drizzle-orm";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { tenantColumns } from "../../../repositories/tenantColumns.ts";
import { tenancyTenant } from "../../../tables/tenancyTenant.ts";

/**
 * Locks the transaction's tenant when it is a demo that is handed over, so
 * that its people are counted one after the other (`insertUser`). Called
 * before anything else shares the row or adds the user: two transactions that
 * do and then both want to change it would wait for each other. No other
 * tenant is locked.
 *
 * @param transaction - The transaction that adds a user, which holds the lock.
 * @returns The demo, or `undefined` for every other tenant and a demo that is not handed over yet.
 */
export async function lockHandedOverDemo(transaction: ITenantTransaction): Promise<ITenant | undefined> {
  const [demo] = await transaction.database
    .select(tenantColumns())
    .from(tenancyTenant)
    .where(
      and(
        eq(tenancyTenant.id, transaction.tenantId),
        eq(tenancyTenant.isDemo, true),
        eq(tenancyTenant.phase, "handed_over"),
      ),
    )
    .limit(1)
    .for("update");
  return demo;
}
