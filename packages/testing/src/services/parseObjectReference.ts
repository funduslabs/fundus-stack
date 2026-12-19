import type { IObjectReference } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IErrorSource } from "../interfaces/IErrorSource.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";

/** `<type>:<id>` (ADR G-0012 §6, `ObjectRef`); like the platform, no wildcard id (`user:*`). */
const OBJECT_PATTERN = /^([a-z0-9_/]+):([A-Za-z0-9_|=+-]+)$/u;

/**
 * Reads `<type>:<id>` into an object reference; `400` `invalid_request`
 * when it is not one, with the `source` of the value, as the platform
 * answers a value that does not match its API document.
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
