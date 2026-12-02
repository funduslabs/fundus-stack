/** A `definition <name>` of a schema. */
const DEFINITION_PATTERN = /\bdefinition\s+([a-z0-9_/]+)/gu;

/**
 * The definition names of a SpiceDB schema, e.g. `notes/notebook`.
 */
export function definitionsOf(schema: string): string[] {
  return [...schema.matchAll(DEFINITION_PATTERN)].flatMap((match) =>
    match[1] === undefined ? [] : [match[1]],
  );
}
