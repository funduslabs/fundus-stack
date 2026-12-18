import { PURGE_BATCH } from "../constants/PURGE_BATCH.ts";
import type { IOutboxExecute } from "../interfaces/IOutboxExecute.ts";
import { purgeProcessedStatement } from "./purgeProcessedStatement.ts";

/**
 * Deletes the processed messages older than `retentionMs`, `PURGE_BATCH` at a time.
 *
 * @param execute - Runs a statement of the outbox.
 * @param table - The quoted name of the outbox table.
 * @param retentionMs - How long a processed message is kept.
 * @returns How many messages were deleted.
 */
export async function purgeProcessedMessages(
  execute: IOutboxExecute,
  table: string,
  retentionMs: number,
): Promise<number> {
  let purged = 0;
  for (;;) {
    const [row] = await execute<{ count: number }>(
      purgeProcessedStatement(table, { olderThanMs: retentionMs, limit: PURGE_BATCH }),
    );
    const count = row?.count ?? 0;
    purged += count;
    if (count < PURGE_BATCH) return purged;
  }
}
