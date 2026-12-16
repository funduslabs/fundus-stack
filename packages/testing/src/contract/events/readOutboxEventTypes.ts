import { attempt } from "@fundusstack/core";
import { useDatabase } from "../../postgres/useDatabase.ts";
import type { OutboxObservationInput } from "./interfaces/OutboxObservationInput.ts";

/** How long reading the outbox may take before the step's events count as unseen. */
const TIMEOUT_MS = 5_000;

/**
 * The types of the events written to the outbox since a point in time of
 * the test process. The offset between the database's clock and the
 * process's is measured on the open connection (the midpoint of a round
 * trip), so the two clocks may differ. Gives up after a few seconds with
 * no types, or gives none when the read fails, and warns either way; the
 * contract gate reports missing evidence.
 */
export async function readOutboxEventTypes(input: OutboxObservationInput): Promise<Set<string>> {
  const read = useDatabase(input.outbox.url, async (sql) => {
    await sql`select set_config('statement_timeout', ${String(TIMEOUT_MS)}, false)`;
    const sent = Date.now();
    const [clock] = await sql<{ now: Date }[]>`select clock_timestamp() as now`;
    const offset = (clock?.now.getTime() ?? sent) - (sent + Date.now()) / 2;
    const rows = await sql<{ type: string }[]>`
      select distinct payload->'event'->>'type' as type from ${sql(input.outbox.table)}
      where payload->>'kind' = 'event' and created_at >= ${new Date(input.since + offset)}`;
    return new Set(rows.map((row) => row.type));
  });
  const failed = attempt(() => read).then((types) => {
    if (types.isOk) return types.value;
    console.warn(`Contract tests: the outbox could not be read: ${String(types.error)}`);
    return new Set<string>();
  });
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<Set<string>>((resolve) => {
    timer = setTimeout(() => {
      console.warn(`Contract tests: reading the outbox took longer than ${TIMEOUT_MS} ms.`);
      resolve(new Set());
    }, TIMEOUT_MS);
  });
  try {
    return await Promise.race([failed, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
