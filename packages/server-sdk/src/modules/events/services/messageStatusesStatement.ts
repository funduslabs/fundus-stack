import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";

/**
 * The status of the given messages of one tenant; ids that are gone
 * (purged after processing) have no row.
 *
 * @param table - The name of the outbox table.
 * @param tenantId - The tenant that owns the messages.
 * @param ids - The ids of the messages to look up.
 * @returns The SQL statement with its values.
 */
export function messageStatusesStatement(
  table: string,
  tenantId: string,
  ids: readonly string[],
): IOutboxStatement {
  return {
    text: `select id, status from ${table} where tenant_id = $1 and id = any(string_to_array($2, ',')::uuid[])`,
    values: [tenantId, ids.join(",")],
  };
}
