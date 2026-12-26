import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../interfaces/IRequestError.ts";

/**
 * Decodes a cursor made by `encodeCursor`. A cursor that was not made by the
 * service is a `400` `invalid_request` for the named parameter.
 *
 * @param cursor - The opaque cursor from `page[after]` or `page[before]`.
 * @param parameter - The name of the query parameter, named in the error.
 * @returns The sort values the cursor holds, or `invalid_request` (`400`) when it is not valid.
 */
export function decodeCursor(cursor: string, parameter: string): IResult<readonly unknown[], IRequestError> {
  const values = parseCursor(cursor);
  if (values.isOk && Array.isArray(values.value) && values.value.length > 0) return ok(values.value);
  return err({
    code: "invalid_request",
    detail: `${parameter} is not a valid cursor.`,
    source: { parameter },
  });
}

/** Parses the JSON in a cursor. */
function parseCursor(cursor: string): IResult<unknown, unknown> {
  try {
    return ok(JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")));
  } catch (error) {
    return err(error);
  }
}
