import type { Sql, TransactionSql } from "postgres";
import type { IQueryAsTenantArgs } from "../interfaces/IQueryAsTenantArgs.ts";
import { useDatabase } from "./useDatabase.ts";

/**
 * Runs queries as the application role in a transaction of one tenant, the
 * way a service's tenant transaction does (`set local app.tenant_id`), to
 * inspect what row-level security lets through.
 *
 * @param input - The connection URL of the application role and the id of the tenant to act as.
 * @param work - The queries to run in the tenant's transaction.
 * @returns What `work` returns, once the transaction is committed.
 */
export async function queryAsTenant<TValue>(
  input: IQueryAsTenantArgs,
  work: (transaction: TransactionSql) => Promise<TValue>,
): Promise<TValue> {
  // The value is wrapped, so `sql.begin` returns it as it is and its type stays TValue.
  const committed = await useDatabase(input.url, (sql: Sql) =>
    sql.begin(async (transaction) => {
      await transaction`select set_config('app.tenant_id', ${input.tenantId}, true)`;
      return { value: await work(transaction) };
    }),
  );
  return committed.value;
}
