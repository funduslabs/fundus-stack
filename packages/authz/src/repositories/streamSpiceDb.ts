import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { callSpiceDb } from "./callSpiceDb.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import type { ISpiceDbRequest } from "../interfaces/ISpiceDbRequest.ts";
import { parseSpiceDbJson } from "../services/parseSpiceDbJson.ts";

/**
 * Calls an endpoint of SpiceDB's HTTP API that streams one JSON object per
 * line, and reads the `result` of every line.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The path and body of the call.
 * @returns The results of the lines, or the `SpiceDbError` of the call or of
 *   the first line that holds an error.
 */
export async function streamSpiceDb<TResult>(
  context: ISpiceDbContext,
  input: ISpiceDbRequest,
): Promise<IResult<TResult[], ISpiceDbError>> {
  const text = await callSpiceDb(context, input);
  if (!text.isOk) return text;
  const results: TResult[] = [];
  for (const line of text.value.split("\n").filter((entry) => entry.trim() !== "")) {
    const parsed = parseSpiceDbJson<{
      readonly result?: TResult;
      readonly error?: { readonly message?: string };
    }>(line);
    if (!parsed.isOk) return parsed;
    if (parsed.value.error !== undefined) {
      return err({
        spiceDbStatus: undefined,
        detail: `SpiceDB ${input.path} failed: ${parsed.value.error.message ?? ""}`,
      });
    }
    if (parsed.value.result !== undefined) results.push(parsed.value.result);
  }
  return ok(results);
}
