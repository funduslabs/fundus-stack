import type { IResult } from "@fundusstack/platform-sdk/core";
import { callSpiceDb } from "./callSpiceDb.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import type { ISpiceDbRequest } from "../interfaces/ISpiceDbRequest.ts";
import { parseSpiceDbJson } from "../services/parseSpiceDbJson.ts";

/**
 * Calls an endpoint of SpiceDB's HTTP API that answers one JSON object.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The path and body of the call.
 * @returns The parsed answer, or the `SpiceDbError` of the call.
 */
export async function postSpiceDb<TResponse>(
  context: ISpiceDbContext,
  input: ISpiceDbRequest,
): Promise<IResult<TResponse, ISpiceDbError>> {
  const text = await callSpiceDb(context, input);
  return text.isOk ? parseSpiceDbJson<TResponse>(text.value) : text;
}
