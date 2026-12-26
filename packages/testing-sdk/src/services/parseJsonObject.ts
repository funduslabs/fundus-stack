import { attemptSync, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import { isJsonObject } from "./isJsonObject.ts";

/**
 * Parses a request body as a JSON object; `400` `invalid_request` at the
 * document's root (`source.pointer` `""`) when it is empty, malformed or
 * not an object, as on the platform.
 *
 * @param text - The raw request body.
 * @returns The parsed object, or `invalid_request` pointing at the document's root.
 */
export function parseJsonObject(text: string): IResult<Record<string, unknown>, IFakeError> {
  const parsed = attemptSync((): unknown => JSON.parse(text));
  const value = parsed.isOk ? parsed.value : undefined;
  if (!isJsonObject(value)) {
    return err({
      code: "invalid_request",
      detail: text === "" ? "This operation requires a request body." : "The body is not a JSON object.",
      source: { pointer: "" },
    });
  }
  return ok(value);
}
