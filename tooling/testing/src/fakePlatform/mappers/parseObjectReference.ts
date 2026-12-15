import type { ObjectReference } from "@fundusstack/authz";
import { FundusError } from "@fundusstack/core";
import type { ErrorSource } from "../interfaces/ErrorSource.ts";

/** `<type>:<id>` (ADR G-0012 §6, `ObjectRef`); like the platform, no wildcard id (`user:*`). */
const OBJECT_PATTERN = /^([a-z0-9_/]+):([A-Za-z0-9_|=+-]+)$/u;

/**
 * Reads `<type>:<id>` into an object reference; `400` `invalid_request`
 * when it is not one, with the `source` of the value, as the platform
 * answers a value that does not match its API document.
 */
export function parseObjectReference(text: unknown, source: ErrorSource): ObjectReference {
  const match = typeof text === "string" ? OBJECT_PATTERN.exec(text) : null;
  if (match?.[1] === undefined || match[2] === undefined) {
    throw new FundusError("invalid_request", `${String(text)} is not <type>:<id>.`, {
      status: 400,
      details: { source },
    });
  }
  return { type: match[1], id: match[2] };
}
