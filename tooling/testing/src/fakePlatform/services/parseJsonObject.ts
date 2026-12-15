import { FundusError } from "@fundusstack/core";

/**
 * Parses a request body as a JSON object; `400` `invalid_request` at the
 * document's root (`source.pointer` `""`) when it is empty, malformed or
 * not an object, as on the platform.
 */
export function parseJsonObject(text: string): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = undefined;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new FundusError(
      "invalid_request",
      text === "" ? "This operation requires a request body." : "The body is not a JSON object.",
      { status: 400, details: { source: { pointer: "" } } },
    );
  }
  return parsed as Record<string, unknown>;
}
