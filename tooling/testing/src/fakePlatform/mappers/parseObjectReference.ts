import type { ObjectReference } from "@funduslabs/authz";
import { FundusError } from "@funduslabs/core";

/** `<type>:<id>` (ADR G-0012 §6, `ObjectRef`). */
const OBJECT_PATTERN = /^([a-z0-9_/]+):([A-Za-z0-9_|=+*-]+)$/u;

/**
 * Reads `<type>:<id>` into an object reference; `400` `bad_request` when
 * it is not one, with the pointer of the value.
 */
export function parseObjectReference(text: unknown, pointer: string): ObjectReference {
  const match = typeof text === "string" ? OBJECT_PATTERN.exec(text) : null;
  if (match?.[1] === undefined || match[2] === undefined) {
    throw new FundusError("bad_request", `${String(text)} is not <type>:<id>.`, {
      status: 400,
      details: { source: { pointer } },
    });
  }
  return { type: match[1], id: match[2] };
}
