import type { IResult } from "@fundusstack/core";
import { callSpiceDb } from "./callSpiceDb.ts";
import type { SpiceDbContext } from "../interfaces/SpiceDbContext.ts";
import type { SpiceDbError } from "../interfaces/SpiceDbError.ts";
import type { SpiceDbRequestInput } from "../interfaces/SpiceDbRequestInput.ts";
import { parseSpiceDbJson } from "../services/parseSpiceDbJson.ts";

/**
 * Calls an endpoint of SpiceDB's HTTP API that answers one JSON object.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The path and body of the call.
 * @returns The parsed answer, or the `SpiceDbError` of the call.
 */
export async function postSpiceDb<TResponse>(
  context: SpiceDbContext,
  input: SpiceDbRequestInput,
): Promise<IResult<TResponse, SpiceDbError>> {
  const text = await callSpiceDb(context, input);
  return text.isOk ? parseSpiceDbJson<TResponse>(text.value) : text;
}
