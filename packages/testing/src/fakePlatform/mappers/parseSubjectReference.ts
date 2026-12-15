import type { SubjectReference } from "@fundusstack/authz";
import type { ErrorSource } from "../interfaces/ErrorSource.ts";
import { parseObjectReference } from "./parseObjectReference.ts";

/** A relation name. */
const RELATION_PATTERN = /^[a-z0-9_]+$/u;

/**
 * Reads `<type>:<id>` or `<type>:<id>#<relation>` into a subject
 * reference; `400` `invalid_request` when it is not one, a wildcard
 * (`user:*`) included, as on the platform (`SubjectRef`).
 */
export function parseSubjectReference(text: unknown, source: ErrorSource): SubjectReference {
  const value = typeof text === "string" ? text : "";
  const separator = value.indexOf("#");
  if (separator === -1) return parseObjectReference(text, source);
  const relation = value.slice(separator + 1);
  const object = parseObjectReference(
    RELATION_PATTERN.test(relation) ? value.slice(0, separator) : text,
    source,
  );
  return { ...object, relation };
}
