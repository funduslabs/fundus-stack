import { isNormalizedPath } from "./isNormalizedPath.ts";
import { placeholdersOf } from "./placeholdersOf.ts";
import { plainPathPattern } from "./plainPathPattern.ts";

/** A segment that is one whole `{field}` placeholder. */
const WHOLE_SEGMENT_PATTERN = /^\{[A-Za-z][A-Za-z0-9_]*\}$/u;

/**
 * Why the `link` of a notification template breaks ADR G-0016 §6.2, or
 * `undefined`: it must be a normalized path below `/<slug>` whose
 * placeholders fill whole segments and name listed `fields`.
 */
export function linkProblemOf(link: string, fields: readonly string[] | undefined): string | undefined {
  const names = placeholdersOf(link);
  if (names === undefined) return "{ and } may only form {field} placeholders.";
  const segments = link.split("/");
  if (segments.some((segment) => segment.includes("{") && !WHOLE_SEGMENT_PATTERN.test(segment))) {
    return "a placeholder must fill a whole segment.";
  }
  const filled = segments.map((segment) => (WHOLE_SEGMENT_PATTERN.test(segment) ? "x" : segment)).join("/");
  if (!plainPathPattern.test(filled) || !isNormalizedPath(filled)) {
    return "must be an absolute path in normalized form without percent-encoding.";
  }
  const unlisted = names.find((name) => fields !== undefined && !fields.includes(name));
  return unlisted === undefined ? undefined : `{${unlisted}} is not a listed field.`;
}
