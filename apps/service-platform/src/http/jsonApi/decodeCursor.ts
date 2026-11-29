import { FundusError } from "@fundusstack/core";

/**
 * Decodes a cursor made by `encodeCursor`. A cursor that was not made by the
 * service is a `400` `invalid_request` for the named parameter.
 */
export function decodeCursor(cursor: string, parameter: string): readonly unknown[] {
  try {
    const values: unknown = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
    if (Array.isArray(values) && values.length > 0) return values;
  } catch {
    // Falls through to the error below.
  }
  throw new FundusError("invalid_request", `${parameter} is not a valid cursor.`, {
    status: 400,
    details: { source: { parameter } },
  });
}
