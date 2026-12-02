import type { HttpExchange } from "../../interfaces/HttpExchange.ts";
import type { OutboxEventCheck } from "../interfaces/OutboxEventCheck.ts";

/**
 * For each operation that answered `2xx` in the exchanges and declares
 * events, which of its declared events are among the written ones.
 */
export function outboxEventChecksOf(
  exchanges: readonly HttpExchange[],
  written: ReadonlySet<string>,
): OutboxEventCheck[] {
  const checks = new Map<string, OutboxEventCheck>();
  for (const { operation, response } of exchanges) {
    if (operation?.events === undefined || operation.events.length === 0) continue;
    if (response.status < 200 || response.status >= 300 || checks.has(operation.operationId)) continue;
    checks.set(operation.operationId, {
      operationId: operation.operationId,
      declared: operation.events,
      written: operation.events.filter((type) => written.has(type)),
    });
  }
  return [...checks.values()];
}
