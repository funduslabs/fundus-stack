import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { SPICEDB_TIMEOUT_MS } from "../constants/SPICEDB_TIMEOUT_MS.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import type { ISpiceDbRequest } from "../interfaces/ISpiceDbRequest.ts";
import { spiceDbErrorCodeOf } from "../services/spiceDbErrorCodeOf.ts";

/**
 * Calls one endpoint of SpiceDB's HTTP API with the preshared key, and gives
 * up when it has not answered completely in time.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The path and body of the call.
 * @returns The raw response text, or a `SpiceDbError` with SpiceDB's status
 *   when the answer is not `200` or none came in time.
 */
export async function callSpiceDb(
  context: ISpiceDbContext,
  input: ISpiceDbRequest,
): Promise<IResult<string, ISpiceDbError>> {
  const timeout = AbortSignal.timeout(input.timeoutMs ?? SPICEDB_TIMEOUT_MS);
  try {
    const response = await fetch(new URL(input.path, context.spiceDb.url), {
      method: "POST",
      headers: {
        authorization: `Bearer ${context.spiceDb.presharedKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(input.body),
      signal: input.signal === undefined ? timeout : AbortSignal.any([input.signal, timeout]),
    });
    const text = await response.text();
    if (response.status === 200) return ok(text);
    const code = spiceDbErrorCodeOf(text);
    return err({
      spiceDbStatus: response.status,
      ...(code === undefined ? {} : { code }),
      detail: `SpiceDB ${input.path} answered ${response.status}: ${text}`,
    });
  } catch (error) {
    return err({ spiceDbStatus: undefined, detail: `SpiceDB ${input.path} cannot be reached`, cause: error });
  }
}
