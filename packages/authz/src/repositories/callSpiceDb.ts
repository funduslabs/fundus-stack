import { err, type IResult, ok } from "@fundusstack/core";
import type { SpiceDbContext } from "../interfaces/SpiceDbContext.ts";
import type { SpiceDbError } from "../interfaces/SpiceDbError.ts";
import type { SpiceDbRequestInput } from "../interfaces/SpiceDbRequestInput.ts";

/**
 * Calls one endpoint of SpiceDB's HTTP API with the preshared key.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The path and body of the call.
 * @returns The raw response text, or a `SpiceDbError` with SpiceDB's status
 *   when the answer is not `200` or none came.
 */
export async function callSpiceDb(
  context: SpiceDbContext,
  input: SpiceDbRequestInput,
): Promise<IResult<string, SpiceDbError>> {
  try {
    const response = await fetch(new URL(input.path, context.spiceDb.url), {
      method: "POST",
      headers: {
        authorization: `Bearer ${context.spiceDb.presharedKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(input.body),
      ...(input.signal === undefined ? {} : { signal: input.signal }),
    });
    const text = await response.text();
    if (response.status === 200) return ok(text);
    return err({
      spiceDbStatus: response.status,
      detail: `SpiceDB ${input.path} answered ${response.status}: ${text}`,
    });
  } catch (error) {
    return err({ spiceDbStatus: undefined, detail: `SpiceDB ${input.path} cannot be reached`, cause: error });
  }
}
