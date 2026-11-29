import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import { postSpiceDb } from "./postSpiceDb.ts";

/**
 * Reads the SpiceDB schema; fails when SpiceDB is unreachable or has no
 * schema. Used by the readiness check.
 */
export async function readSchema(context: SpiceDbContext, signal?: AbortSignal): Promise<string> {
  const response = await postSpiceDb<{ readonly schemaText: string }>(context, {
    path: "/v1/schema/read",
    body: {},
    ...(signal === undefined ? {} : { signal }),
  });
  return response.schemaText;
}
