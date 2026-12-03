import type { IncomingMessage } from "node:http";
import { FundusError } from "@funduslabs/core";
import { readBody } from "./readBody.ts";

/**
 * Reads a request body as a JSON object; `400` `invalid_request` when it is not one.
 */
export async function readJsonBody(request: IncomingMessage): Promise<Record<string, unknown>> {
  const text = await readBody(request);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = undefined;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new FundusError("invalid_request", "The body is not a JSON object.", { status: 400 });
  }
  return parsed as Record<string, unknown>;
}
