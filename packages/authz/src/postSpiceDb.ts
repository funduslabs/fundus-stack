import { callSpiceDb } from "./callSpiceDb.ts";
import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import type { SpiceDbRequestInput } from "./interfaces/SpiceDbRequestInput.ts";

/**
 * Calls an endpoint of SpiceDB's HTTP API that answers one JSON object.
 */
export async function postSpiceDb<TResponse>(
  context: SpiceDbContext,
  input: SpiceDbRequestInput,
): Promise<TResponse> {
  return JSON.parse(await callSpiceDb(context, input)) as TResponse;
}
