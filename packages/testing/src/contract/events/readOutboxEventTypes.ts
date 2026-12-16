import { attempt, err, type IError, type IResult, ok } from "@fundusstack/core";
import { useDatabase } from "../../postgres/useDatabase.ts";
import type { OutboxObservationInput } from "./interfaces/OutboxObservationInput.ts";

/** How long reading the outbox may take before the step's events count as unseen. */
const TIMEOUT_MS = 5_000;

/**
 * The types of the events written to the outbox since a point in time of
 * the test process. The offset between the database's clock and the
 * process's is measured on the open connection (the midpoint of a round
 * trip), so the two clocks may differ. Gives up after a few seconds, and
 * fails when the read fails; the caller counts the step's events as
 * unseen, and the contract gate reports missing evidence.
 */
export async function readOutboxEventTypes(
  input: OutboxObservationInput,
): Promise<IResult<Set<string>, IError<"database_unavailable" | "gateway_timeout">>> {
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
  const failed = attempt(() => read).then((types): IResult<Set<string>, IError<"database_unavailable">> =>
    types.isOk
      ? ok(types.value)
      : err({
          code: "database_unavailable",
          detail: `Contract tests: the outbox could not be read: ${String(types.error)}`,
          cause: types.error,
        }),
  );
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<IResult<Set<string>, IError<"gateway_timeout">>>((resolve) => {
    timer = setTimeout(() => {
      resolve(
        err({
          code: "gateway_timeout",
          detail: `Contract tests: reading the outbox took longer than ${TIMEOUT_MS} ms.`,
        }),
      );
    }, TIMEOUT_MS);
  });
  try {
    return await Promise.race([failed, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
