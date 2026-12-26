import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IErrorSource } from "../interfaces/IErrorSource.ts";
import { parseObjectReference } from "./parseObjectReference.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";

/** A relation name. */
const RELATION_PATTERN = /^[a-z0-9_]+$/u;

/**
 * Reads `<type>:<id>` or `<type>:<id>#<relation>` into a subject
 * reference; `400` `invalid_request` when it is not one, a wildcard
 * (`user:*`) included, as on the platform (`SubjectRef`).
 *
 * @param text - The value to read, as it came in the request; anything but a string fails.
 * @param source - Where the value sits in the request, for the error's `source`.
 * @returns The subject reference, or `invalid_request` with that `source`.
 */
export function parseSubjectReference(
  text: unknown,
  source: IErrorSource,
): IResult<ISubjectReference, IFakeError> {
  const value = typeof text === "string" ? text : "";
  const separator = value.indexOf("#");
  if (separator === -1) return parseObjectReference(text, source);
  const relation = value.slice(separator + 1);
  const object = parseObjectReference(
    RELATION_PATTERN.test(relation) ? value.slice(0, separator) : text,
    source,
  );
  return object.isOk ? ok({ ...object.value, relation }) : object;
}
