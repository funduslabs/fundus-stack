import type { Sql, TransactionSql } from "postgres";
import type { TenantQueryInput } from "../interfaces/TenantQueryInput.ts";
import { useDatabase } from "./useDatabase.ts";

/**
 * Runs queries as the application role in a transaction of one tenant, the
 * way a service's tenant transaction does (`set local app.tenant_id`, ADR
 * G-0011 §7.4.3), to inspect what row-level security lets through.
 */
export async function queryAsTenant<T>(
  input: TenantQueryInput,
  work: (transaction: TransactionSql) => Promise<T>,
): Promise<T> {
  return useDatabase(input.url, (sql: Sql) =>
    sql.begin(async (transaction) => {
      await transaction`select set_config('app.tenant_id', ${input.tenantId}, true)`;
      return work(transaction);
    }),
  ) as Promise<T>;
}
