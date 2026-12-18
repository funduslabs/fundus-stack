import type { ISubjectReference } from "@fundusstack/authz";
import { type IResult, ok } from "@fundusstack/core";
import type { ErrorSource } from "../interfaces/ErrorSource.ts";
import { parseObjectReference } from "./parseObjectReference.ts";
import type { FakeError } from "../interfaces/FakeError.ts";

/** A relation name. */
const RELATION_PATTERN = /^[a-z0-9_]+$/u;

/**
 * Reads `<type>:<id>` or `<type>:<id>#<relation>` into a subject
 * reference; `400` `invalid_request` when it is not one, a wildcard
 * (`user:*`) included, as on the platform (`SubjectRef`).
 */
export function parseSubjectReference(
  text: unknown,
  source: ErrorSource,
): IResult<ISubjectReference, FakeError> {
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
