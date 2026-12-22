import { and, eq, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import type { ISecretSourceListQuery } from "../interfaces/ISecretSourceListQuery.ts";
import { secretsSource } from "../tables/secretsSource.ts";
import { containsText } from "./containsText.ts";

/** Sort fields whose cursor values are timestamps. */
const TIMESTAMP_FIELDS: readonly string[] = ["createdAt"] as const;

/**
 * Reads the sources of the transaction's tenant, in the sort order,
 * starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The text to search, sort order, cursor and page size.
 * @returns At most `limit` sources.
 */
export async function listSecretSourceRows(
  transaction: ITenantTransaction,
  input: ISecretSourceListQuery,
): Promise<ISecretSource[]> {
  const columns = {
    name: sql`${secretsSource.name}`,
    createdAt: sql`date_trunc('milliseconds', ${secretsSource.createdAt})`,
    id: sql`${secretsSource.id}::text`,
  };
  const { after, orderBy } = sortConditionsOf(input, columns, TIMESTAMP_FIELDS);
  return transaction.database
    .select()
    .from(secretsSource)
    .where(
      and(
        eq(secretsSource.tenantId, transaction.tenantId),
        input.search === undefined ? undefined : containsText(secretsSource.name, input.search),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}
