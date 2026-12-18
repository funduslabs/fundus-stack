import { type IResult, ok } from "@fundusstack/core";
import type { SpiceDbContext } from "../interfaces/SpiceDbContext.ts";
import type { SpiceDbError } from "../interfaces/SpiceDbError.ts";
import { postSpiceDb } from "./postSpiceDb.ts";

/**
 * Reads the SpiceDB schema. Used by the readiness check.
 *
 * @param context - The connection to SpiceDB.
 * @param signal - Aborts the call, e.g. after the readiness timeout.
 * @returns The schema text, or the `SpiceDbError` of the call when SpiceDB is
 *   unreachable or has no schema.
 */
export async function readSchema(
  context: SpiceDbContext,
  signal?: AbortSignal,
): Promise<IResult<string, SpiceDbError>> {
  const response = await postSpiceDb<{ readonly schemaText: string }>(context, {
    path: "/v1/schema/read",
    body: {},
    ...(signal === undefined ? {} : { signal }),
  });
  return response.isOk ? ok(response.value.schemaText) : response;
}
