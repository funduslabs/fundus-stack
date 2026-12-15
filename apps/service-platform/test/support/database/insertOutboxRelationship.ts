import { useDatabase } from "@fundusstack/testing";
import type { OutboxRelationshipInput } from "./interfaces/OutboxRelationshipInput.ts";
import { parseRelationship } from "../spiceDb/parseRelationship.ts";

/**
 * Writes an outbox message with a relationship write the way the service
 * does in `withTenantTransaction`: as the application role, with
 * `app.tenant_id` set for the transaction. Stands in for an operation that
 * writes relationships until one is built.
 */
export async function insertOutboxRelationship(input: OutboxRelationshipInput): Promise<void> {
  const payload = {
    kind: "relationshipWrite",
    updates: [{ operation: input.operation ?? "touch", relationship: parseRelationship(input.relationship) }],
  };
  await useDatabase(input.url, (sql) =>
    sql.begin(async (transaction) => {
      await transaction`select set_config('app.tenant_id', ${input.tenantId}, true)`;
      await transaction`insert into platform.outbox_message (tenant_id, id, payload) values (${input.tenantId}, ${input.id}, ${transaction.json(payload)})`;
    }),
  );
}
