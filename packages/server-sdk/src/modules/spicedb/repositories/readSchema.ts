import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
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
  context: ISpiceDbContext,
  signal?: AbortSignal,
): Promise<IResult<string, ISpiceDbError>> {
  const response = await postSpiceDb<{ readonly schemaText: string }>(context, {
    path: "/v1/schema/read",
    body: {},
    ...(signal === undefined ? {} : { signal }),
  });
  return response.isOk ? ok(response.value.schemaText) : response;
}
