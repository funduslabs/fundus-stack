import type { IHttpExchange } from "../interfaces/IHttpExchange.ts";
import type { IOutboxEventCheck } from "../interfaces/IOutboxEventCheck.ts";

/**
 * For each operation of the exchanges that declares events, which of its
 * declared events are among the written ones.
 */
export function outboxEventChecksOf(
  exchanges: readonly IHttpExchange[],
  written: ReadonlySet<string>,
): IOutboxEventCheck[] {
  const checks = new Map<string, IOutboxEventCheck>();
  for (const { operation } of exchanges) {
    if (operation?.events === undefined || operation.events.length === 0) continue;
    if (checks.has(operation.operationId)) continue;
    checks.set(operation.operationId, {
      operationId: operation.operationId,
      declared: operation.events,
      written: operation.events.filter((type) => written.has(type)),
    });
  }
  return [...checks.values()];
}
