import type { SubjectReference } from "@funduslabs/authz";
import { parseObjectReference } from "./parseObjectReference.ts";

/** A relation name. */
const RELATION_PATTERN = /^[a-z0-9_]+$/u;

/**
 * Reads `<type>:<id>` or `<type>:<id>#<relation>` into a subject
 * reference; `400` `bad_request` when it is not one.
 */
export function parseSubjectReference(text: unknown, pointer: string): SubjectReference {
  const value = typeof text === "string" ? text : "";
  const separator = value.indexOf("#");
  if (separator === -1) return parseObjectReference(text, pointer);
  const relation = value.slice(separator + 1);
  const object = parseObjectReference(
    RELATION_PATTERN.test(relation) ? value.slice(0, separator) : text,
    pointer,
  );
  return { ...object, relation };
}
