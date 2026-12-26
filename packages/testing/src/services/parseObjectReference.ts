import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IErrorSource } from "../interfaces/IErrorSource.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";

/** `<type>:<id>` (`ObjectRef`); like the platform, no wildcard id (`user:*`). */
const OBJECT_PATTERN = /^([a-z0-9_/]+):([A-Za-z0-9_|=+-]+)$/u;

/**
 * Reads `<type>:<id>` into an object reference; `400` `invalid_request`
 * when it is not one, with the `source` of the value, as the platform
 * answers a value that does not match its API document.
 *
 * @param text - The value to read, as it came in the request; anything but a string fails.
 * @param source - Where the value sits in the request, for the error's `source`.
 * @returns The object reference, or `invalid_request` with that `source`.
 */
export function parseObjectReference(
  text: unknown,
  source: IErrorSource,
): IResult<IObjectReference, IFakeError> {
  const match = typeof text === "string" ? OBJECT_PATTERN.exec(text) : null;
  if (match?.[1] === undefined || match[2] === undefined) {
    return err({ code: "invalid_request", detail: `${String(text)} is not <type>:<id>.`, source });
  }
  return ok({ type: match[1], id: match[2] });
}
